/* eslint-disable indent */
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
import { ObjectId } from 'mongodb';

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
import { TeamService } from 'src/modules/team/services';
import { getTeamLinkProps } from 'src/kernel/helpers/link.helper';
import Stripe from 'stripe';
import { PaymentTransactionModel, StripeConnectAccountModel } from '../models';
import { PAYMENT_TRANSACTION_MODEL_PROVIDER, STRIPE_CONNECT_ACCOUNT_MODEL_PROVIDER, STRIPE_WEBHOOK_LOG_MODEL_PROVIDER } from '../providers';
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
    @Inject(forwardRef(() => TeamService))
    private readonly teamService: TeamService,
    @Inject(STRIPE_WEBHOOK_LOG_MODEL_PROVIDER)
    private readonly WebhookLogModel: Model<StripeWebhookLogModel>,
    @Inject(STRIPE_CONNECT_ACCOUNT_MODEL_PROVIDER)
    private readonly stripeConnectAccountModel: Model<StripeConnectAccountModel>

  ) { }

  private stripeInstance: Stripe | null = null;

  private stripeSecretKeyCache: string | null = null;

  private getStripeInstance(): Stripe {
    const secretKey = SettingService.getValueByKey(SETTING_KEYS.STRIPE_SECRET_KEY);
    if (this.stripeInstance && this.stripeSecretKeyCache === secretKey) {
      return this.stripeInstance;
    }
    this.stripeSecretKeyCache = secretKey;
    this.stripeInstance = new Stripe(secretKey, { apiVersion: '2024-06-20' });
    return this.stripeInstance;
  }

  /**
   * Verify Stripe webhook signature and parse the event
   * @param rawBody - Raw request body as Buffer
   * @param signature - Stripe-Signature header value
   * @returns Parsed Stripe event if valid, null if verification fails
   */
  public verifyWebhookSignature(rawBody: Buffer, signature: string): Stripe.Event | null {
    const endpointSecret = SettingService.getValueByKey(SETTING_KEYS.STRIPE_ENDPOINT_SECRET);
    const connectEndpointSecret = SettingService.getValueByKey(SETTING_KEYS.STRIPE_CONNECT_ENDPOINT_SECRET);

    if (!endpointSecret && !connectEndpointSecret) {
      console.error('No Stripe webhook endpoint secrets configured. Rejecting webhook.');
      return null;
    }

    const stripe = this.getStripeInstance();

    // Try platform endpoint secret first
    if (endpointSecret) {
      try {
        return stripe.webhooks.constructEvent(rawBody, signature, endpointSecret);
      } catch (err) {
        // Fall through to try Connect secret
      }
    }

    // Try Connect endpoint secret
    if (connectEndpointSecret) {
      try {
        return stripe.webhooks.constructEvent(rawBody, signature, connectEndpointSecret);
      } catch (err) {
        // Both secrets failed
      }
    }

    console.error('Stripe webhook signature verification failed with all configured secrets.');
    return null;
  }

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
      paymentGateway, sourceId, targetId, target, type, originalPrice, products, couponInfo, source
    } = transaction;
    return this.TransactionModel.create({
      paymentGateway,
      source,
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

  // public async stripeInvoiceWebhook(payload: Record<string, any>) {
  //   const { data, type } = payload;
  //   if (type !== 'invoice.finalized') return { ok: true };

  //   const invoiceId = data?.object?.id;
  //   const invoice = await this.stripeService.retrieveInvoice(invoiceId);
  //   if (!invoice || !invoice.payment_intent) return { ok: false };
  //   const paymentIntent = await this.stripeService.retrievePaymentIntent(invoice.payment_intent as string);
  //   if (!paymentIntent) return { ok: false };
  //   const transactionId = data?.object?.parent?.subscription_details?.metadata?.transactionId;
  //   const subscriptionId = data?.object?.parent?.subscription_details?.subscription;
  //   let transaction = transactionId && await this.PaymentTransactionModel.findOne({ _id: transactionId });
  //   if (!transaction && invoiceId) {
  //     transaction = await this.PaymentTransactionModel.findOne({ invoiceId });
  //   }
  //   if (!transaction && subscriptionId) {
  //     transaction = await this.PaymentTransactionModel.findOne({ subscriptionId });
  //   }
  //   if (!transaction) return { success: false };
  //   transaction.stripeClientSecret = paymentIntent.client_secret;
  //   if (transaction.stripeClientSecret && transaction.status !== 'success') {
  //     await this.socketUserService.emitToUsers(transaction.sourceId, 'stripe_confirm_payment', PaymentTransactionDto.fromModel(transaction));
  //   }
  //   await transaction.save();
  //   return { success: true };
  // }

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
      await this.queueEventService.publish(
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
    const { successUrl } = metadata;

    const paymentIntentId = data?.object.id;
    const paymentIntent = await this.stripeService.retrievePaymentIntent(paymentIntentId);
    const invoiceId = paymentIntent.invoice;
    const invoice = typeof invoiceId === 'string' && await this.stripeService.retrieveInvoice(invoiceId);
    const subscriptionId = invoice?.subscription;

    // if (type === 'payment_intent.created') return { ok: true };
    const transactionId = data?.object?.metadata?.transactionId || data?.object?.invoice?.metadata?.transactionId || invoice?.subscription_details?.metadata?.transactionId;

    let transaction = transactionId && await this.TransactionModel.findOne({ _id: transactionId });
    if (!transaction && invoiceId && typeof invoiceId === 'string') {
      transaction = await this.TransactionModel.findOne({ invoiceId });
    }
    if (!transaction && subscriptionId && typeof subscriptionId === 'string') {
      transaction = await this.TransactionModel.findOne({ subscriptionId }).sort({ createdAt: -1 });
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
                data: renewalTransaction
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
        redirectUrl = successUrl || (transaction.target === 'team' ? `/payment/success?transactionId=${transaction._id.toString().slice(16, 24)}&teamId=${transaction.teamId}` : `/payment/success?transactionId=${transaction._id.toString().slice(16, 24)}&performerId=${transaction.performerId}`);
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

  public async updateVerifiedStatus(
    refId: string | ObjectId,
    type: string,
    status: boolean
  ): Promise<any> {
    switch (type) {
      case 'team':
        await this.teamService.updateOne(
          {
            _id: refId
          },
          {
            verifiedStripe: status,
            updatedAt: new Date()
          }
        );
        break;
      case 'individual':
        await this.performerService.updateOne(
          {
            _id: refId
          },
          {
            verifiedStripe: status,
            updatedAt: new Date()
          }
        );
        break;
      default:
        break;
    }
  }

  public async stripeAccountWebhook(
    payload: Record<string, any>
  ): Promise<any> {
    const { type, data, account } = payload;
    const response = data?.object;
    const {
      payouts_enabled, details_submitted, metadata, charges_enabled, business_type
    } = response;
    if (!metadata || !metadata.sourceId) {
      // Account created outside our platform or metadata not yet set
      return;
    }
    const {
      sourceId, teamId, source, type: accountType
    } = metadata;
    let stripeConnectAccount = await this.stripeService.getConnectAccountByAccountId(account);

    // If no DB record exists, this might be first webhook for account created before Phase 2
    // (or account created via Stripe dashboard directly)
    if (!stripeConnectAccount) {
      // Determine status from webhook data
      const initialStatus = this.stripeService.determineStripeStatus(response);
      const isConnected = initialStatus === 'active';

      // eslint-disable-next-line new-cap
      stripeConnectAccount = accountType === 'team' ? new this.stripeConnectAccountModel({
        accountId: account,
        source,
        sourceId,
        type: 'team_account',
        teamId,
        business_type,
        payoutsEnabled: payouts_enabled,
        chargesEnabled: charges_enabled,
        detailsSubmitted: details_submitted,
        status: initialStatus,
        createdAt: new Date(),
        updatedAt: new Date()
        // eslint-disable-next-line new-cap
      }) : new this.stripeConnectAccountModel({
        accountId: account,
        source,
        sourceId,
        type: 'performer_account',
        business_type,
        payoutsEnabled: payouts_enabled,
        chargesEnabled: charges_enabled,
        detailsSubmitted: details_submitted,
        status: initialStatus,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      await stripeConnectAccount.save();

      // Update performer/team with account ID and initial status
      if (accountType === 'team') {
        await this.teamService.updateOne(
          { _id: teamId },
          {
            $set: {
              stripeAccountId: account,
              stripeStatus: initialStatus,
              isStripeConnected: isConnected,
              updatedAt: new Date()
            }
          }
        );
      } else {
        await this.performerService.updateOne(
          { _id: sourceId },
          {
            $set: {
              stripeAccountId: account,
              stripeStatus: initialStatus,
              stripeConnected: isConnected,
              updatedAt: new Date()
            }
          }
        );
      }
    }

    switch (type) {
      case 'account.updated':
      {
        if (response.requirements && stripeConnectAccount) {
          const { disabled_reason, requirement_description } = response.requirements;
          const currentRequirements = response.requirements.currently_due;
          const pastRequirements = response.requirements.past_due;
          const performer = await this.performerService.findById(stripeConnectAccount.sourceId);
          if (!performer && accountType !== 'team') {
            break;
          }

          if (disabled_reason?.includes('rejected')) {
            await this.stripeService.updateOne({
              accountId: account
            }, {
              status: 'rejected',
              currentlyDue: null,
              updatedAt: new Date()
            });
            // Sync rejected status to performer/team
            if (accountType === 'team') {
              await this.teamService.updateOne(
                { _id: stripeConnectAccount?.teamId },
                {
                  $set: {
                    stripeStatus: 'rejected',
                    isStripeConnected: false,
                    updatedAt: new Date()
                  }
                }
              );
            } else {
              await this.performerService.updateOne(
                { _id: performer._id },
                {
                  $set: {
                    stripeStatus: 'rejected',
                    stripeConnected: false,
                    updatedAt: new Date()
                  }
                }
              );
            }
            break;
          }
          if (!pastRequirements?.includes('individual.id_number') && !currentRequirements?.includes('individual.id_number')) {
            accountType === 'team' ? await this.updateVerifiedStatus(stripeConnectAccount?.teamId, 'team', true) : await this.updateVerifiedStatus(performer._id, 'individual', true);
          } else {
            accountType === 'team' ? await this.updateVerifiedStatus(stripeConnectAccount?.teamId, 'team', false) : await this.updateVerifiedStatus(performer._id, 'individual', false);
          }
          if (stripeConnectAccount.business_type === 'company') {
            if (![pastRequirements, currentRequirements].some((req) => req?.includes('representative.id_number') || req?.includes('owners.id_number'))) {
              accountType === 'team' ? await this.updateVerifiedStatus(stripeConnectAccount?.teamId, 'team', true) : await this.updateVerifiedStatus(performer._id, 'individual', true);
            } else {
              accountType === 'team' ? await this.updateVerifiedStatus(stripeConnectAccount?.teamId, 'team', false) : await this.updateVerifiedStatus(performer._id, 'individual', false);
            }
          }
          if (currentRequirements?.length > 0 || pastRequirements?.length > 0) {
            let bankingUrl = '/banking';
            await this.stripeService.updateOne({
              accountId: account
            }, {
              currentlyDue: currentRequirements,
              currentlyDueUpdatedDay: new Date(),
              payoutsEnabled: payouts_enabled,
              detailsSubmitted: details_submitted,
              chargesEnabled: charges_enabled,
              status: 'restricted',
              updatedAt: new Date()
            });

            // Sync restricted status to performer/team
            const restrictedRequirements = {
              currently_due: currentRequirements,
              past_due: pastRequirements,
              disabled_reason,
              updatedAt: new Date()
            };
            if (accountType === 'team') {
              const team = await this.teamService.findById(stripeConnectAccount?.teamId);
              bankingUrl = `${getTeamLinkProps(team).as}/manager/${team.slug || team._id}?tab=stripe`;
              await this.teamService.updateOne(
                { _id: stripeConnectAccount?.teamId },
                {
                  $set: {
                    stripeStatus: 'restricted',
                    isStripeConnected: false,
                    lastStripeRequirements: restrictedRequirements,
                    updatedAt: new Date()
                  }
                }
              );
            } else {
              await this.performerService.updateOne(
                { _id: performer._id },
                {
                  $set: {
                    stripeStatus: 'restricted',
                    stripeConnected: false,
                    lastStripeRequirements: restrictedRequirements,
                    updatedAt: new Date()
                  }
                }
              );
            }

            currentRequirements?.length > 0 && (
              await this.queueEventService.publish(
                NEW_STRIPE_REQUIREMENT_CHANNEL,
                {
                  channel: NEW_STRIPE_REQUIREMENT_CHANNEL,
                  eventName: EVENT.CREATED,
                  data: {
                    performer,
                    currentRequirements,
                    pastRequirements,
                    disabled_reason,
                    currentRiskReview: requirement_description,
                    bankingUrl
                  }
                }
              ));
          } else if (payouts_enabled && charges_enabled) {
            await this.stripeService.updateOne({
              accountId: account
            }, {
              currentlyDue: currentRequirements,
              currentlyDueUpdatedDay: new Date(),
              payoutsEnabled: payouts_enabled,
              detailsSubmitted: details_submitted,
              chargesEnabled: charges_enabled,
              status: 'active',
              updatedAt: new Date()
            });
            // Sync active status to performer/team
            if (accountType === 'team') {
              await this.teamService.updateOne(
                { _id: stripeConnectAccount?.teamId },
                {
                  $set: {
                    stripeStatus: 'active',
                    isStripeConnected: true,
                    updatedAt: new Date()
                  }
                }
              );
            } else {
              await this.performerService.updateOne(
                { _id: performer._id },
                {
                  $set: {
                    stripeStatus: 'active',
                    stripeConnected: true,
                    updatedAt: new Date()
                  }
                }
              );
            }
          }
        }
        break;
      }
      case 'account.application.deauthorized':
        {
          if (stripeConnectAccount) {
            await Promise.all([
              this.stripeService.updateOne(
                { accountId: stripeConnectAccount.accountId },
                { status: 'closed', closedAt: new Date(), updatedAt: new Date() }
              ),
              this.performerService.updateOne(
                { stripeAccountId: stripeConnectAccount.accountId },
                {
                  stripeAccountId: '',
                  verifiedStripe: false,
                  stripeConnected: false,
                  stripeStatus: 'closed',
                  updatedAt: new Date()
                }
              ),
              this.teamService.updateOne(
                { stripeAccountId: stripeConnectAccount.accountId },
                {
                  stripeAccountId: '',
                  verifiedStripe: false,
                  isStripeConnected: false,
                  stripeStatus: 'closed',
                  updatedAt: new Date()
                }
              )
            ]);
          }
          break;
        }
      default: break;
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
