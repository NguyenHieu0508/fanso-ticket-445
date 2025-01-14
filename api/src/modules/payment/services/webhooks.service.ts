/* eslint-disable camelcase */
import {
  Injectable, Inject, forwardRef, BadRequestException, HttpException
} from '@nestjs/common';
import {
  EntityNotFoundException,
  QueueEventService
} from 'src/kernel';
import { EVENT } from 'src/kernel/constants';
import { Model } from 'mongoose';
import { PerformerService } from 'src/modules/performer/services';
import { SUBSCRIPTION_STATUS } from 'src/modules/subscription/constants';
import { SubscriptionService } from 'src/modules/subscription/services/subscription.service';
import { SocketUserService } from 'src/modules/socket/services/socket-user.service';
import { UserService } from 'src/modules/user/services';
import { SubscriptionModel } from 'src/modules/subscription/models/subscription.model';
import { PAYOUT_REQUEST_MODEL_PROVIDER } from 'src/modules/payout-request/providers/payout-request.provider';
import { PayoutRequestModel } from 'src/modules/payout-request/models/payout-request.model';
import { StripeWebhookLogModel } from 'src/modules/payment/models/stripe-webhook-log.model';

import { merge } from 'lodash';
import {
  PAYOUT_REQUEST_CHANEL, PAYOUT_REQUEST_EVENT, SOURCE_TYPE, STATUSES
} from 'src/modules/payout-request/constants';
import { SettingService } from 'src/modules/settings';
import { SETTING_KEYS } from 'src/modules/settings/constants';
import { MailerService } from 'src/modules/mailer';
import { isObjectId } from 'src/kernel/helpers/string.helper';
import { PERFORMER_UPDATE_STATUS_CHANNEL, VERIFY_DOCUMENT_STATUS_CHANNEL } from 'src/modules/performer/constants';
import { PerformerDto } from 'src/modules/performer/dtos';
import { PaymentTransactionModel } from '../models';
import { PAYMENT_TRANSACTION_MODEL_PROVIDER, STRIPE_WEBHOOK_LOG_MODEL_PROVIDER } from '../providers';
import {
  PAYMENT_STATUS,
  PAYMENT_TARGET_TYPE,
  PAYMENT_TYPE,
  TRANSACTION_SUCCESS_CHANNEL,
  NEW_STRIPE_REQUIREMENT_CHANNEL
} from '../constants';
import { PaymentDto } from '../dtos';
import { StripeService } from './stripe.service';
import { PaymentService } from './payment.service';

@Injectable()
export class WebhooksPaymentService {
  constructor(
    @Inject(forwardRef(() => SubscriptionService))
    private readonly subscriptionService: SubscriptionService,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @Inject(forwardRef(() => PaymentService))
    private readonly paymentService: PaymentService,
    @Inject(PAYOUT_REQUEST_MODEL_PROVIDER)
    private readonly payoutRequestModel: Model<PayoutRequestModel>,
    private readonly mailService: MailerService,
    @Inject(PAYMENT_TRANSACTION_MODEL_PROVIDER)
    private readonly TransactionModel: Model<PaymentTransactionModel>,
    private readonly queueEventService: QueueEventService,
    private readonly socketUserService: SocketUserService,
    @Inject(forwardRef(() => StripeService))
    private readonly stripeService: StripeService,
    @Inject(STRIPE_WEBHOOK_LOG_MODEL_PROVIDER)
    private readonly WebhookLogModel: Model<StripeWebhookLogModel>

  ) { }

  public async ccbillSinglePaymentSuccessWebhook(payload: Record<string, any>) {
    const transactionId = payload['X-transactionId'] || payload.transactionId;
    if (!transactionId) {
      throw new BadRequestException();
    }
    if (!isObjectId(transactionId)) {
      return { ok: false };
    }
    const transaction = await this.TransactionModel.findById(
      transactionId
    );
    if (!transaction) {
      return { ok: false };
    }
    transaction.status = PAYMENT_STATUS.SUCCESS;
    transaction.paymentResponseInfo = payload;
    transaction.updatedAt = new Date();
    await transaction.save();
    await this.queueEventService.publish(
      TRANSACTION_SUCCESS_CHANNEL,
      {
        channel: TRANSACTION_SUCCESS_CHANNEL,
        eventName: EVENT.CREATED,
        data: new PaymentDto(transaction)
      }
    );
    const redirectUrl = `/payment/success?transactionId=${transaction._id.toString().slice(16, 24)}&performerId=${transaction.performerId}`;
    redirectUrl && await this.socketUserService.emitToUsers(transaction.sourceId, 'payment_status_callback', { redirectUrl });
    return { ok: true };
  }

  public async ccbillRenewalSuccessWebhook(payload: any) {
    const subscriptionId = payload.subscriptionId || payload.subscription_id;
    if (!subscriptionId) {
      throw new BadRequestException();
    }
    const subscription = await this.subscriptionService.findBySubscriptionId(subscriptionId);
    if (!subscription) {
      return { ok: false };
    }
    const transaction = await this.createCCbillRenewalSubscriptionPaymentTransaction(subscription, payload);

    await this.queueEventService.publish(
      TRANSACTION_SUCCESS_CHANNEL,
      {
        channel: TRANSACTION_SUCCESS_CHANNEL,
        eventName: EVENT.CREATED,
        data: new PaymentDto(transaction)
      }
    );
    return { ok: true };
  }

  public async ccbillUserReactivation(payload: any) {
    const { subscriptionId } = payload;
    const subscription = await this.subscriptionService.findBySubscriptionId(subscriptionId);
    if (!subscription) {
      throw new EntityNotFoundException();
    }
    subscription.status = SUBSCRIPTION_STATUS.ACTIVE;
    subscription.updatedAt = new Date();
    await subscription.save();
    await Promise.all([
      this.performerService.updateSubscriptionStat(subscription.performerId, 1),
      this.userService.updateStats(subscription.userId, { 'stats.totalSubscriptions': 1 })
    ]);
  }

  public async createCCbillRenewalSubscriptionPaymentTransaction(subscription: SubscriptionModel, payload: any) {
    const price = payload.billedAmount || payload.accountingAmount;
    const { userId, performerId, subscriptionType } = subscription;
    const performer = await this.performerService.findById(performerId);
    return this.TransactionModel.create({
      paymentGateway: 'ccbill',
      source: 'user',
      sourceId: userId,
      target: PAYMENT_TARGET_TYPE.PERFORMER,
      targetId: performerId,
      performerId,
      type: this.subscriptionService.getPaymentType(subscriptionType),
      originalPrice: price,
      totalPrice: price,
      products: [{
        price,
        quantity: 1,
        name: `${subscriptionType} subscription ${performer?.name || performer?.username}`,
        description: `recurring ${subscriptionType} subscription ${performer?.name || performer?.username}`,
        productId: performerId,
        productType: PAYMENT_TARGET_TYPE.PERFORMER,
        performerId
      }],
      couponInfo: null,
      status: PAYMENT_STATUS.SUCCESS,
      paymentResponseInfo: payload
    });
  }

  private async createRenewalSubscription(transaction: PaymentTransactionModel, totalPrice: number, paymentResponseInfo: any) {
    const {
      paymentGateway, sourceId, targetId, target, type, originalPrice, products, couponInfo
    } = transaction;
    return this.TransactionModel.create({
      paymentGateway,
      source: 'user',
      sourceId,
      target,
      targetId,
      performerId: ![PAYMENT_TYPE.MONTHLY_SUBSCRIPTION_TEAM, PAYMENT_TYPE.YEARLY_SUBSCRIPTION_TEAM, PAYMENT_TYPE.MONTHLY_SUPER_SUBSCRIPTION].includes(type) ? targetId : null,
      teamId: [PAYMENT_TYPE.MONTHLY_SUBSCRIPTION_TEAM, PAYMENT_TYPE.YEARLY_SUBSCRIPTION_TEAM, PAYMENT_TYPE.MONTHLY_SUPER_SUBSCRIPTION].includes(type) ? targetId : null,
      type: type === PAYMENT_TYPE.FREE_SUBSCRIPTION ? PAYMENT_TYPE.MONTHLY_SUBSCRIPTION : type,
      originalPrice,
      totalPrice,
      products,
      couponInfo,
      status: PAYMENT_STATUS.SUCCESS,
      paymentResponseInfo
    });
  }

  public async stripeSubscriptionWebhook(payload: Record<string, any>) {
    const { data, type } = payload;
    if (type.includes('customer.subscription.created')) return { success: true };
    const subscriptionId = data?.object?.id;
    const transactionId = data?.object?.metadata?.transactionId;
    if (!subscriptionId && !transactionId) {
      throw new HttpException('Missing subscriptionId or transactionId', 404);
    }
    const subscription = await this.subscriptionService.findBySubscriptionId(subscriptionId);

    if (!subscription) throw new HttpException('Subscription was not found', 404);
    subscription.status = data?.object?.status !== 'active' ? SUBSCRIPTION_STATUS.DEACTIVATED : SUBSCRIPTION_STATUS.ACTIVE;
    subscription.updatedAt = new Date();

    await subscription.save();
    const existedTransaction = transactionId && await this.TransactionModel.findById(transactionId);

    if (existedTransaction) {
      existedTransaction.invoiceId = data?.object?.latest_invoice;
      existedTransaction.updatedAt = new Date();
      subscription.status !== 'deactivated' && await this.queueEventService.publish(
        TRANSACTION_SUCCESS_CHANNEL,
        {
          channel: TRANSACTION_SUCCESS_CHANNEL,
          eventName: EVENT.CREATED,
          data: existedTransaction
        }
      );
      await existedTransaction.save();
    }
    return { success: true };
  }

  public async stripePaymentWebhook(payload: Record<string, any>) {
    const { type, data } = payload;
    if (type === 'payment_intent.created') return { ok: true };
    const metadata = data?.object?.metadata;
    const { transactionId, successUrl } = metadata;
    const invoiceId = data?.object?.invoice || data?.object?.id;

    if (!invoiceId && !transactionId) {
      throw new HttpException('Missing invoiceId or transactionId', 404);
    }
    let transaction = transactionId && await this.TransactionModel.findOne({ _id: transactionId });
    if (!transaction) {
      transaction = invoiceId && await this.TransactionModel.findOne({ invoiceId });
    }
    if (!transaction) throw new HttpException('Transaction was not found', 404);

    let redirectUrl = '';
    switch (type) {
      case 'payment_intent.processing':
        transaction.status = PAYMENT_STATUS.PROCESSING;
        break;
      case 'payment_intent.canceled':
        redirectUrl = `/payment/cancel?transactionId=${transaction._id.toString().slice(16, 24)}`;
        transaction.status = PAYMENT_STATUS.CANCELED;
        break;
      case 'payment_intent.payment_failed':
        redirectUrl = `/payment/cancel?transactionId=${transaction._id.toString().slice(16, 24)}`;
        transaction.status = PAYMENT_STATUS.FAIL;
        break;
      case 'payment_intent.requires_action':
        transaction.status = PAYMENT_STATUS.REQUIRE_AUTHENTICATION;
        // redirectUrl = data?.object?.next_action?.use_stripe_sdk?.stripe_js || data?.object?.next_action?.redirect_to_url?.url || '/user/payment-history';
        transaction.stripeClientSecret = data?.object?.client_secret;
        transaction.stripeClientSecret && await this.socketUserService.emitToUsers(transaction.sourceId, 'stripe_confirm_payment', new PaymentDto(transaction));
        break;
      case 'payment_intent.succeeded':
        if ([PAYMENT_TYPE.FREE_SUBSCRIPTION, PAYMENT_TYPE.MONTHLY_SUBSCRIPTION, PAYMENT_TYPE.MONTHLY_SUPER_SUBSCRIPTION, PAYMENT_TYPE.YEARLY_SUBSCRIPTION, PAYMENT_TYPE.MONTHLY_SUBSCRIPTION_TEAM, PAYMENT_TYPE.YEARLY_SUBSCRIPTION_TEAM].includes(transaction.type)) {
          if (transaction.status === PAYMENT_STATUS.SUCCESS) {
            // create new record for renewal
            const totalP = Number(data?.object?.amount || 0) / 100 || Number(data?.object?.amount_received || 0) / 100 || transaction.totalPrice;
            const renewalTransaction = await this.createRenewalSubscription(transaction, totalP, payload);
            await this.queueEventService.publish(
              TRANSACTION_SUCCESS_CHANNEL,
              {
                channel: TRANSACTION_SUCCESS_CHANNEL,
                eventName: EVENT.CREATED,
                data: new PaymentDto(renewalTransaction)
              }
            );
          } else {
            transaction.status = PAYMENT_STATUS.SUCCESS;
            await this.queueEventService.publish(
              TRANSACTION_SUCCESS_CHANNEL,
              {
                channel: TRANSACTION_SUCCESS_CHANNEL,
                eventName: EVENT.CREATED,
                data: new PaymentDto(transaction)
              }
            );
          }
        }
        if ([PAYMENT_TYPE.FEED, PAYMENT_TYPE.PRODUCT, PAYMENT_TYPE.TIP, PAYMENT_TYPE.VIDEO].includes(transaction.type)) {
          transaction.status = PAYMENT_STATUS.SUCCESS;
          transaction.updatedAt = new Date();
          await transaction.save();
          transaction.target === 'team' ? this.stripeService.sendTeamTips(transaction.sourceId, transaction.teamId, metadata?.refInfo, transaction._id) : this.stripeService.updateCheckoutTransaction(transaction.performerId, transaction.sourceId, metadata.refId, metadata?.refInfo, transaction.type, transaction._id);
        }
        // if (metadata?.transaction_type) {
        //   this.stripeService.updateBalanceResource(data?.object, transaction.targetId);
        // }
        // this.stripeService.handleFeeSplit(paymentIntentId, transaction._id, amount);
        redirectUrl = successUrl || `/payment/success?transactionId=${transaction._id.toString().slice(16, 24)}&performerId=${transaction.performerId}`;
        break;
      default: break;
    }
    transaction.paymentResponseInfo = payload;
    transaction.updatedAt = new Date();

    await transaction.save();
    redirectUrl && await this.socketUserService.emitToUsers(transaction.sourceId, 'payment_status_callback', { redirectUrl, transactionType: transaction.type });
    return { success: true };
  }

  public async stripePayoutWebhook(
    payload: Record<string, any>
  ): Promise<any> {
    const { type, data, account } = payload;
    const responsePayout = data?.object;
    const request = await this.payoutRequestModel.findOne({ payoutId: responsePayout.id });
    const connectedAccount = await this.stripeService.getConnectAccountByAccountId(account);

    switch (type) {
      case 'payout.created':
      {
        if (request) {
          return { ok: true };
        }
        const payoutData = {
          ...responsePayout,
          status: STATUSES.PENDING,
          source: SOURCE_TYPE.PERFORMER,
          sourceId: connectedAccount.sourceId,
          paymentAccountType: 'stripe',
          requestTokens: responsePayout.amount / 100,
          tokenConversionRate: SettingService.getValueByKey(SETTING_KEYS.TOKEN_CONVERSION_RATE) || 1,
          payoutId: responsePayout.id,
          updatedAt: new Date(),
          createdAt: new Date()
        } as PayoutRequestModel;
        await this.payoutRequestModel.create(payoutData);
        break;
      }
      case 'payout.paid':
        {
          if (!request) {
            throw new EntityNotFoundException();
          }
          const oldStatus = request.status;
          merge(request, responsePayout);
          request.updatedAt = new Date();
          request.status = STATUSES.DONE;
          await request.save();
          await this.queueEventService.publish(
            PAYOUT_REQUEST_CHANEL,
            {
              channel: PAYOUT_REQUEST_CHANEL,
              eventName: PAYOUT_REQUEST_EVENT.UPDATED,
              data: {
                request,
                oldStatus
              }
            }
          );
        }
        break;
      default: break;
    }
    return { success: true };
  }

  public async stripeIdentityWebhook(
    payload: Record<string, any>
  ): Promise<any> {
    const { type, data } = payload;
    const response = data?.object;
    const { metadata, status, last_error } = response;
    const user = await this.performerService.findById(metadata.user_id);
    const oldVerifiedDocument = user.verifiedDocument;

    switch (type) {
      case 'identity.verification_session.created':
      {
        if (response) {
          await this.performerService.updateOne({ _id: user._id }, { ...user, verifyDocumentStatus: status, updatedAt: new Date() });
          this.stripeService.createIdentityInfo(data);
          return { ok: true };
        }
        break;
      }
      case 'identity.verification_session.requires_input':
      {
        if (last_error) {
          await this.performerService.updateOne({ _id: user._id }, {
            ...user, submittedDocument: false, verifyDocumentStatus: 'rejected', updatedAt: new Date()
          });
        }
        await this.queueEventService.publish(
          VERIFY_DOCUMENT_STATUS_CHANNEL,
          {
            channel: VERIFY_DOCUMENT_STATUS_CHANNEL,
            eventName: EVENT.REJECTED,
            data: {
              ...new PerformerDto(user)
            }
          }
        );
        break;
      }
      case 'identity.verification_session.verified':
      {
        await this.performerService.updateOne({ _id: user._id }, {
          ...user, verifiedDocument: true, verifyDocumentStatus: status, updatedAt: new Date()
        });
        const newPerformer = await this.performerService.findById(metadata.user_id);
        if (oldVerifiedDocument !== newPerformer.verifiedDocument && newPerformer.verifiedDocument) {
          await this.queueEventService.publish(
            PERFORMER_UPDATE_STATUS_CHANNEL,
            {
              channel: PERFORMER_UPDATE_STATUS_CHANNEL,
              eventName: EVENT.UPDATED,
              data: {
                ...new PerformerDto(newPerformer),
                oldVerifiedDocument
              }
            }
          );
        }
        break;
      }
      case 'identity.verification_session.processing':
      {
        await this.performerService.updateOne({ _id: user._id }, {
          ...user, submittedDocument: true, verifyDocumentStatus: status, updatedAt: new Date()
        });
        break;
      }
      default: break;
    }
    return { success: true };
  }

  public async stripeAccountWebhook(
    payload: Record<string, any>
  ): Promise<any> {
    const { type, data, account } = payload;
    const response = data?.object;
    const { payouts_enabled, details_submitted } = response;
    const connectAccount = await this.stripeService.getConnectAccountByAccountId(account);

    switch (type) {
      case 'account.updated':
      {
        if (response.requirements && connectAccount) {
          const { disabled_reason, requirement_description } = response.requirements;
          const currentRequirements = response.requirements.currently_due;
          const pastRequirements = response.requirements.past_due;
          const eventuallyRequirements = response.requirements.eventually_due;
          const performer = await this.performerService.findById(connectAccount.sourceId);
          if (disabled_reason?.includes('rejected')) {
            await this.stripeService.updateOne({
              accountId: account
            }, {
              status: 'rejected'
            });
            await this.performerService.updateOne(
              {
                _id: performer._id
              },
              {
                stripeCurrentlyDue: null,
                updatedAt: new Date()
              }
            );
            break;
          }
          if (!eventuallyRequirements.includes('individual.id_number') && !pastRequirements.includes('individual.id_number') && !currentRequirements.includes('individual.id_number')) {
            await this.performerService.updateOne(
              {
                _id: performer._id
              },
              {
                verifiedStripe: true,
                updatedAt: new Date()
              }
            );
          } else {
            await this.performerService.updateOne(
              {
                _id: performer._id
              },
              {
                verifiedStripe: false,
                updatedAt: new Date()
              }
            );
          }
          await this.performerService.updateOne(
            {
              _id: performer._id
            },
            {
              stripeCurrentlyDue: currentRequirements,
              stripeRiskReview: requirement_description,
              updatedAt: new Date()
            }
          );
          if (currentRequirements?.length > 0 || pastRequirements?.length > 0) {
            await this.stripeService.updateOne({
              accountId: account
            }, {
              status: 'restricted'
            });
            currentRequirements?.length > 0 && (
              await this.queueEventService.publish(
                NEW_STRIPE_REQUIREMENT_CHANNEL,
                {
                  channel: NEW_STRIPE_REQUIREMENT_CHANNEL,
                  eventName: EVENT.CREATED,
                  data: {
                    performer,
                    currentRequirements,
                    currentRiskReview: requirement_description
                  }
                }
              ));
          } else if (payouts_enabled && details_submitted) {
            await this.stripeService.updateOne({
              accountId: account
            }, {
              status: 'active'
            });
            break;
          }
        }
        break;
      }
      default: break;
    }
    return { success: true };
  }

  public async updateAccountWebhook(
    response: Record<string, any>,
    performer
  ): Promise<any> {
    const { payouts_enabled, details_submitted } = response;
    if (response.requirements) {
      const { disabled_reason, requirement_description } = response.requirements;
      const currentRequirements = response.requirements.currently_due;
      const pastRequirements = response.requirements.past_due;
      const eventuallyRequirements = response.requirements.eventually_due;
      if (disabled_reason?.includes('rejected')) {
        await this.stripeService.updateOne({
          accountId: response.id
        }, {
          status: 'rejected'
        });
        await this.performerService.updateOne(
          {
            _id: performer._id
          },
          {
            stripeCurrentlyDue: null,
            updatedAt: new Date()
          }
        );
        return { success: true };
      }
      if (!eventuallyRequirements.includes('individual.id_number') && !pastRequirements.includes('individual.id_number') && !currentRequirements.includes('individual.id_number')) {
        await this.performerService.updateOne(
          {
            _id: performer._id
          },
          {
            verifiedStripe: true,
            updatedAt: new Date()
          }
        );
      } else {
        await this.performerService.updateOne(
          {
            _id: performer._id
          },
          {
            verifiedStripe: false,
            updatedAt: new Date()
          }
        );
      }
      await this.performerService.updateOne(
        {
          _id: performer._id
        },
        {
          stripeCurrentlyDue: currentRequirements,
          stripeRiskReview: requirement_description,
          updatedAt: new Date()
        }
      );
      if (currentRequirements?.length > 0 || pastRequirements?.length > 0) {
        await this.stripeService.updateOne({
          accountId: response.id
        }, {
          status: 'restricted'
        });
        currentRequirements?.length > 0 && (
          await this.queueEventService.publish(
            NEW_STRIPE_REQUIREMENT_CHANNEL,
            {
              channel: NEW_STRIPE_REQUIREMENT_CHANNEL,
              eventName: EVENT.CREATED,
              data: {
                performer,
                currentRequirements,
                currentRiskReview: requirement_description
              }
            }
          ));
      } else if (payouts_enabled && details_submitted) {
        await this.stripeService.updateOne({
          accountId: response.id
        }, {
          status: 'active'
        });
        return { success: true };
      }
    }
    return { success: true };
  }

  public async checkoutSessionWebhook(
    payload: Record<string, any>
  ): Promise<any> {
    const { type, data } = payload;
    const response = data?.object;
    const stripeTax = response?.total_details?.amount_tax;
    const transactionId = response?.metadata?.transactionId;
    const transaction = transactionId && await this.TransactionModel.findOne({ _id: transactionId });

    const checkoutSession = await this.stripeService.findCheckoutSessionById(response.id);
    if (!checkoutSession || !transaction) {
      return { success: true };
    }

    // todo handle more update session
    switch (type) {
      case 'checkout.session.async_payment_failed':
      {
        await this.stripeService.updateCheckoutSession({ id: response._id }, { status: 'completed', paymentStatus: response.payment_status });
        break;
      }
      case 'checkout.session.async_payment_succeeded':
      {
        await this.stripeService.updateCheckoutSession({ id: response._id }, { status: 'completed', paymentStatus: response.payment_status });
        break;
      }
      case 'checkout.session.completed':
      {
        await this.stripeService.updateCheckoutSession({ id: response._id }, { status: 'completed', paymentStatus: response.payment_status });
        if (stripeTax > 0) {
          await this.paymentService.updateOne({ _id: transactionId }, { tax: stripeTax / 100 });
        }
        break;
      }
      case 'checkout.session.expired':
      {
        await this.stripeService.updateCheckoutSession({ id: response._id }, { status: 'expired', paymentStatus: response.payment_status });
        break;
      }
      default: break;
    }
    return { success: true };
  }

  public async handleTaxUpdateWebhook(
    payload: Record<string, any>
  ): Promise<any> {
    const { type, data, account } = payload;
    const response = data?.object;
    // todo handle more update tax
    switch (type) {
      case 'tax.settings.updated':
      {
        if (response) {
          await this.stripeService.updateOne({ accountId: account }, { taxCode: response?.defaults?.tax_code, taxHeadOffice: response?.head_office });
        }
        break;
      }
      default: break;
    }
    return { success: true };
  }

  public async stripeWebhookLog(payload: any) {
    return this.WebhookLogModel.create({
      ...payload
    });
  }
}
