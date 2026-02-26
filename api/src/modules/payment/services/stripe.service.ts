import {
  HttpException,
  Inject,
  Injectable,
  NotFoundException,
  forwardRef
} from '@nestjs/common';
import { Model, Types } from 'mongoose';
import { PayoutRequestDto } from 'src/modules/payout-request/dtos/payout-request.dto';
import { PerformerDto } from 'src/modules/performer/dtos';
import { PerformerService } from 'src/modules/performer/services';
import { SettingService } from 'src/modules/settings';
import { SETTING_KEYS } from 'src/modules/settings/constants';
import { SubscriptionModel } from 'src/modules/subscription/models/subscription.model';
import { UserDto } from 'src/modules/user/dtos';
import Stripe from 'stripe';
import moment = require('moment');
import { EntityNotFoundException, QueueEventService, StringHelper } from 'src/kernel';
import { CHECKOUT_TYPE, PRODUCT_TYPE, STRIPE_SESSION_TYPE } from 'src/modules/performer-assets/constants';
import { getPersonName } from 'src/kernel/helpers/string.helper';
import {
  PURCHASE_ITEM_STATUS
} from 'src/modules/token-transaction/constants';
import { OverProductStockException } from 'src/modules/token-transaction/exceptions';
import { PurchaseProductsPayload, SendTipsPayload } from 'src/modules/token-transaction/payloads';
import { FeedDto } from 'src/modules/feed/dtos';
import { FeedService } from 'src/modules/feed/services';
import { VideoService, ProductService } from 'src/modules/performer-assets/services';
import { SocketUserService } from 'src/modules/socket/services/socket-user.service';
import { EVENT } from 'src/kernel/constants';
import { MESSAGE_TYPE } from 'src/modules/message/constants';
import { MessageService } from 'src/modules/message/services';
import { UserService } from 'src/modules/user/services';
import { EarningService } from 'src/modules/earning/services/earning.service';
import { TeamService } from 'src/modules/team/services';
import { SubscriptionService } from 'src/modules/subscription/services/subscription.service';
import { getTeamLinkProps } from 'src/kernel/helpers/link.helper';
import { PAYMENT_TYPE, TRANSACTION_SUCCESS_CHANNEL } from '../constants';
import {
  CheckoutSessionModel, PaymentTransactionModel, StripeConnectAccountModel, StripeIdentityModel,
  SubscriptionPlanModel, SubscriptionTeamPlanModel
} from '../models';
import { AuthorizeCardPayload } from '../payloads/authorise-card.payload';
import {
  STRIPE_CONNECT_ACCOUNT_MODEL_PROVIDER, STRIPE_IDENTITY_MODEL_PROVIDER, SUBSCRIPTION_PLAN_MODEL_PROVIDER, SUBSCRIPTION_TEAM_PLAN_MODEL_PROVIDER, CHECKOUT_SESSION_MODEL_PROVIDER, STRIPE_CONNECT_FAILURE_MODEL_PROVIDER
} from '../providers';
import { CustomerCardService } from './customer-card.service';
import { ConnectAccountPayload, StripeCheckoutSessionPayload } from '../payloads';
import { MissingConfigPaymentException } from '../exceptions';
import { PaymentService } from './payment.service';
import { CheckoutSessionDto } from '../dtos/checkout-session.dto';
import { PaymentDto, StripeDto } from '../dtos';

interface SubscriptionCreate {
  amount: number;
  performerId: string;
  userId: string;
  email: string;
  recurring: {
    interval: 'month' | 'year';
    interval_count: number;
  };
  name: string;
  type: string;
  transactionId: string;
}

@Injectable()
export class StripeService {
  constructor(
    @Inject(STRIPE_CONNECT_ACCOUNT_MODEL_PROVIDER)
    private readonly stripeConnectAccountModel: Model<StripeConnectAccountModel>,
    @Inject(STRIPE_CONNECT_FAILURE_MODEL_PROVIDER)
    private readonly stripeConnectFailureModel: Model<any>,
    private readonly queueEventService: QueueEventService,
    private readonly socketUserService: SocketUserService,
    @Inject(STRIPE_IDENTITY_MODEL_PROVIDER)
    private readonly stripeIdentityModel: Model<StripeIdentityModel>,
    @Inject(SUBSCRIPTION_PLAN_MODEL_PROVIDER)
    private readonly subscriptionPlanModel: Model<SubscriptionPlanModel>,
    @Inject(SUBSCRIPTION_TEAM_PLAN_MODEL_PROVIDER)
    private readonly subscriptionTeamPlanModel: Model<SubscriptionTeamPlanModel>,
    @Inject(CHECKOUT_SESSION_MODEL_PROVIDER)
    private readonly checkoutSessionModel: Model<CheckoutSessionModel>,
    @Inject(forwardRef(() => CustomerCardService))
    private readonly customerCardService: CustomerCardService,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(forwardRef(() => PaymentService))
    private readonly paymentService: PaymentService,
    @Inject(forwardRef(() => VideoService))
    private readonly videoService: VideoService,
    @Inject(forwardRef(() => ProductService))
    private readonly productService: ProductService,
    @Inject(forwardRef(() => FeedService))
    private readonly feedService: FeedService,
    @Inject(forwardRef(() => MessageService))
    private readonly messageService: MessageService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @Inject(forwardRef(() => EarningService))
    private readonly earningService: EarningService,
    @Inject(forwardRef(() => TeamService))
    private readonly teamService: TeamService,
    @Inject(forwardRef(() => SubscriptionService))
    private readonly subscriptionService: SubscriptionService

  ) { }

  private stripeInstance: Stripe | null = null;

  private stripeSecretKey: string | null = null;

  public getCredentials() {
    const secretKey = SettingService.getValueByKey(SETTING_KEYS.STRIPE_SECRET_KEY);
    if (this.stripeInstance && this.stripeSecretKey === secretKey) {
      return this.stripeInstance;
    }
    this.stripeSecretKey = secretKey;
    this.stripeInstance = new Stripe(secretKey, { apiVersion: '2024-06-20' });
    return this.stripeInstance;
  }

  private checkProduction() {
    const secretKey = SettingService.getValueByKey(SETTING_KEYS.STRIPE_SECRET_KEY);
    return secretKey?.includes('live') ?? false;
  }

  private async verifyTeamOwnership(teamId: string | any, userId: string | any) {
    if (!teamId || teamId === 'undefined') return;
    const team = await this.teamService.findById(teamId);
    if (!team) {
      throw new HttpException('Team not found', 404);
    }
    const isOwner = (team.owners || []).some((id) => id.toString() === userId.toString());
    if (!isOwner) {
      throw new HttpException('You do not have permission to manage this team\'s Stripe account', 403);
    }
  }

  /**
   * Log failed Stripe Connect account creation attempts for debugging and recovery
   */
  private async logConnectFailure(data: {
    performerId?: string;
    teamId?: string;
    userId?: string;
    stripeAccountId?: string;
    accountType: 'individual' | 'business' | 'non_profit';
    failureStage: 'stripe_create' | 'db_save' | 'stripe_rollback' | 'db_rollback';
    errorCode?: string;
    errorMessage: string;
    requestPayload?: any;
    stripeError?: any;
    rollbackStatus?: 'not_needed' | 'pending' | 'completed' | 'failed';
    rollbackError?: string;
  }) {
    try {
      // Sanitize request payload - remove sensitive data
      const sanitizedPayload = data.requestPayload ? {
        ...data.requestPayload,
        ssn_last_4: data.requestPayload.ssn_last_4 ? '[REDACTED]' : undefined,
        dob: data.requestPayload.dob ? '[REDACTED]' : undefined,
        id_number: data.requestPayload.id_number ? '[REDACTED]' : undefined
      } : undefined;

      await this.stripeConnectFailureModel.create({
        ...data,
        requestPayload: sanitizedPayload,
        createdAt: new Date()
      });
    } catch (logError) {
      // Don't let logging failure affect main flow
      console.error('Failed to log Stripe Connect failure:', logError);
    }
  }

  private async retrieveCustomer(user: UserDto) {
    try {
      const stripe = this.getCredentials();
      const query = {
        sourceId: user._id,
        paymentGateway: 'stripe',
        isProduction: this.checkProduction()
      };
      let customer = await this.customerCardService.findOneCustomer(query);
      if (customer) return customer;
      const data = await stripe.customers.create({
        email: user.email,
        name: (user.firstName && user.lastName && `${user.firstName} ${user.lastName}`) || user.name || user.username,
        description: `Create customer ${user.name || user.username}`
      });
      customer = await this.customerCardService.createCustomer({
        ...query,
        source: user.isPerformer ? 'performer' : 'user',
        createdAt: new Date(),
        updatedAt: new Date(),
        customerId: data.id,
        name: data.name,
        email: data.email
      });
      return customer;
    } catch (e) {
      throw new HttpException(e?.raw?.message || e?.response || e || 'Retrieve Customer on Stripe error, please try again later', 400);
    }
  }

  public async retrieveInvoice(invoiceId: string) {
    const stripe = this.getCredentials();
    const invoice = await stripe.invoices.retrieve(invoiceId);
    return invoice;
  }

  public async authoriseCard(user: UserDto, payload: AuthorizeCardPayload) {
    const {
      last4Digits, holderName, year, month, brand, token
    } = payload;
    try {
      const stripe = this.getCredentials();
      // find & update customer Id
      const customer = await this.retrieveCustomer(user);
      const query = {
        source: user.isPerformer ? 'performer' : 'user',
        sourceId: user._id,
        customerId: customer.customerId,
        paymentGateway: 'stripe',
        isProduction: this.checkProduction(),
        last4Digits,
        year,
        month,
        brand
      };
      let card = await this.customerCardService.findOneCard(query);
      if (card) throw new HttpException('Duplicated payment card!', 422);
      const data = await stripe.customers.createSource(customer.customerId, {
        source: token
      });
      card = await this.customerCardService.createCard({
        ...query,
        createdAt: new Date(),
        updatedAt: new Date(),
        holderName: holderName || (user.firstName && user.lastName && `${user.firstName} ${user.lastName}`) || user.name,
        token: data.id
      });
      return card;
    } catch (e) {
      throw new HttpException(e?.raw?.message || e?.response || e || 'Authorise card on Stripe error, please try again later', 400);
    }
  }

  public async removeCard(user: UserDto, cardId: string) {
    try {
      const stripe = this.getCredentials();
      const customer = await this.retrieveCustomer(user);
      const deleted = await stripe.customers.deleteSource(customer.customerId, cardId);
      return deleted;
    } catch (e) {
      throw new HttpException(e?.raw?.message || e?.response || 'Remove card on Stripe error, please try again later', 400);
    }
  }

  public async getStripeProduct(performer: PerformerDto, type: string) {
    try {
      const stripe = this.getCredentials();
      // eslint-disable-next-line no-nested-ternary
      const name = type === PAYMENT_TYPE.MONTHLY_SUBSCRIPTION ? 'Monthly subscription' : type === PAYMENT_TYPE.MONTHLY_SUPER_SUBSCRIPTION ? 'Monthly super subscription' : type === PAYMENT_TYPE.YEARLY_SUBSCRIPTION ? 'Yearly subscription' : `Free subscription in ${performer?.durationFreeSubscriptionDays} days`;
      // eslint-disable-next-line no-nested-ternary
      const price = this.subscriptionService.getSubsciptionPrice(type, performer);
      const plan = await this.subscriptionPlanModel.findOne({
        performerId: performer._id,
        subscriptionType: type,
        // eslint-disable-next-line no-nested-ternary
        price
      });
      if (plan) return plan;
      const stripeProduct = await stripe.products.create({
        name: `${name} ${performer?.name || performer?.username || `${performer?.firstName} ${performer?.lastName}`}`,
        description: `${name} ${performer?.name || performer?.username || `${performer?.firstName} ${performer?.lastName}`}`
      });
      const newProduct = await this.subscriptionPlanModel.create({
        performerId: performer._id,
        subscriptionType: type,
        price,
        planId: stripeProduct.id,
        metaData: stripeProduct
      });
      return newProduct;
    } catch (e) {
      throw new HttpException(e?.raw?.message || e?.response || 'Create a subscription plan on Stripe error, please try again later', 400);
    }
  }

  public async createStripeTeamProduct(teamId: string, type: string): Promise<any> {
    try {
      const stripe = this.getCredentials();
      const team = await this.teamService.findById(teamId);
      if (!team) throw new HttpException('Team not found', 404);
      // If Stripe Product ID already exists, return the product
      const price = type === PAYMENT_TYPE.YEARLY_SUBSCRIPTION_TEAM ? team.yearlySubscriptionPrice : team.monthlySubscriptionPrice;
      const plan = await this.subscriptionPlanModel.findOne({
        teamId: team._id,
        subscriptionType: type,
        price
      });
      if (plan) return plan;

      // Create a new Stripe Product
      const stripeProduct = await stripe.products.create({
        name: type === PAYMENT_TYPE.YEARLY_SUBSCRIPTION_TEAM ? `Yearly subscription for ${team.name}` : `Monthly subscription for ${team.name}`,
        description: type === PAYMENT_TYPE.YEARLY_SUBSCRIPTION_TEAM ? `Yearly support the ${team.name} team.` : `Monthly support the ${team.name} team.`
      });
      // Save the Stripe Product ID to the team
      team.stripeProductId = stripeProduct.id;
      await team.save();

      // return stripeProduct;
      const newProduct = await this.subscriptionTeamPlanModel.create({
        teamId: team._id,
        subscriptionType: type,
        price,
        planId: stripeProduct.id,
        metaData: stripeProduct
      });
      return newProduct;
    } catch (error) {
      throw new HttpException(
        error?.raw?.message || 'Error creating Stripe product',
        400
      );
    }
  }

  public async createTeamSubscriptionPlan(
    transaction: PaymentTransactionModel,
    teamId: string,
    user: UserDto,
    cardId: string,
    successUrl: string
  ): Promise<any> {
    try {
      const stripe = this.getCredentials();
      // Get team details
      const team = await this.teamService.findById(teamId);
      if (!team) throw new HttpException('Team not found', 404);
      const connectAccount = await this.stripeConnectAccountModel.findOne({ teamId: team._id, status: { $ne: 'closed' } });
      if (!connectAccount) {
        throw new HttpException('This team hasn\'t connected with Stripe yet!', 422);
      }
      // Ensure a Stripe Product exists for the team
      const product = await this.createStripeTeamProduct(teamId, transaction.type);
      // Retrieve or create Stripe Customer for the user
      const customer = await this.retrieveCustomer(user);
      // Create a subscription plan for the team
      const price = transaction.type === PAYMENT_TYPE.FREE_SUBSCRIPTION ? team.monthlySubscriptionPrice : transaction.totalPrice;
      const commission = team?.commission || 0.2;
      const stripeFeeCommissionPercent = 2.9 * (1 - commission);

      const subscription = await stripe.subscriptions.create({
        customer: customer.customerId,
        default_payment_method: cardId,
        automatic_tax: { enabled: !!customer.address },
        metadata: {
          transactionId: transaction._id.toString(),
          success_url: successUrl,
          transaction_type: 'team'
        },
        items: [
          {
            price_data: {
              currency: 'usd',
              unit_amount: 100 * price,
              product: product.planId,
              recurring: {
                interval: 'month',
                interval_count: transaction.type === PAYMENT_TYPE.YEARLY_SUBSCRIPTION_TEAM ? 12 : 1
              }
            },
            metadata: {
              transactionId: transaction._id.toString(),
              success_url: successUrl
            }
          }
        ],
        transfer_data: {
          destination: connectAccount.accountId,
          amount_percent: 100 - commission * 100 - stripeFeeCommissionPercent// % percentage,
        }
      });
      return subscription;
    } catch (error) {
      throw new HttpException(
        error?.raw?.message || 'Error creating subscription plan',
        400
      );
    }
  }

  public async createSubscriptionPlan(transaction: PaymentTransactionModel, performer: PerformerDto, user: UserDto, cardId: string, successUrl: string) {
    try {
      if (!performer.verifiedDocument) {
        throw new HttpException('This creator hasn\'t verified document with Stripe yet!', 404);
      }
      const connectAccount = await this.stripeConnectAccountModel.findOne({
        sourceId: transaction.performerId,
        type: 'performer_account',
        status: { $ne: 'closed' }
      });

      if (!connectAccount) throw new HttpException('This creator hasn\'t connected with Stripe yet!', 404);
      const stripe = this.getCredentials();
      const product = await this.getStripeProduct(performer, transaction.type);

      const customer = await this.retrieveCustomer(user);
      const commission = performer.commissionPercentage || SettingService.getValueByKey(SETTING_KEYS.PERFORMER_COMMISSION);
      // monthly subscription will be used once free trial end
      const price = transaction.type === PAYMENT_TYPE.FREE_SUBSCRIPTION ? performer.monthlyPrice : transaction.totalPrice;
      const stripeFeeCommissionPercent = 2.9 * (1 - commission);

      const plan = await stripe.subscriptions.create({
        customer: customer.customerId,
        default_payment_method: cardId,
        automatic_tax: { enabled: !!customer.address },
        metadata: {
          transactionId: transaction._id.toString(),
          success_url: successUrl
        },
        items: [
          {
            price_data: {
              currency: 'usd',
              unit_amount: 100 * price,
              product: product.planId,
              recurring: {
                interval: 'month',
                interval_count: transaction.type === PAYMENT_TYPE.YEARLY_SUBSCRIPTION ? 12 : 1
              }
            },
            metadata: {
              transactionId: transaction._id.toString(),
              success_url: successUrl
            }
          }
        ],
        transfer_data: {
          destination: connectAccount.accountId,
          amount_percent: 100 - commission * 100 - stripeFeeCommissionPercent // % percentage,
        },
        trial_period_days: transaction.type === PAYMENT_TYPE.FREE_SUBSCRIPTION ? performer.durationFreeSubscriptionDays : 0
      });
      return plan;
    } catch (e) {
      throw new HttpException(e?.raw?.message || e?.response || 'Create a subscription plan on Stripe error, please try again later', 400);
    }
  }

  public async deleteSubscriptionPlan(subscription: SubscriptionModel) {
    try {
      const stripe = this.getCredentials();
      const plan = await stripe.subscriptions.retrieve(subscription.subscriptionId);
      plan && await stripe.subscriptions.cancel(plan.id);
      return true;
    } catch (e) {
      throw new HttpException(e?.raw?.message || e?.response || 'Delete a subscription plan on Stripe error, please try again later', 400);
    }
  }

  public async createSingleCharge(payload: any) {
    try {
      const {
        transaction, item, user, cardId
      } = payload;
      const stripe = this.getCredentials();
      const customer = await this.retrieveCustomer(user);
      const charge = await stripe.paymentIntents.create({
        amount: transaction.totalPrice * 100, // convert cents to dollars
        currency: 'usd',
        customer: customer.customerId,
        payment_method: cardId,
        description: `${user?.name || user?.username} purchase ${transaction.type} ${item.name}`,
        metadata: {
          transactionId: transaction._id.toString() // to track on webhook
        },
        receipt_email: user.email,
        setup_future_usage: 'off_session'
      });
      return charge;
    } catch (e) {
      throw new HttpException(e?.raw?.message || e?.response || 'Charge error, please try again later', 400);
    }
  }

  public async subscription({
    recurring, performerId, userId, amount, name, type, transactionId
  }: SubscriptionCreate) {
    try {
      const stripe = this.getCredentials();
      const price = await stripe.prices.create({
        currency: 'usd',
        unit_amount: amount * 100,
        recurring: {
          ...recurring
        },
        product_data: {
          name,
          metadata: {
            type,
            performerId,
            userId,
            firstTransactionId: transactionId
          }
        }
      });

      const session = await stripe.checkout.sessions.create({
        billing_address_collection: 'auto',
        automatic_tax: { enabled: true },
        line_items: [
          {
            price: price.id,
            // For metered billing, do not pass quantity
            quantity: 1
          }
        ],
        mode: 'subscription',
        success_url: `${process.env.USER_URL}/payment/success?performerId=${performerId}`,
        cancel_url: `${process.env.USER_URL}/payment/cancel`
      });

      return { paymentUrl: session.url };
    } catch (e) {
      throw new HttpException(e?.raw?.message || e?.response || 'Charge error, please try again later', 400);
    }
  }

  public async retrievePaymentIntent(clientIntentSecret: string) {
    const stripe = this.getCredentials();
    return stripe.paymentIntents.retrieve(clientIntentSecret);
  }

  public async searchProduct(productId: string) {
    const stripe = this.getCredentials();
    const product = await stripe.products.retrieve(productId);
    return product;
  }

  // Stripe Connect
  public async getConnectByQuery(query: any) {
    return this.stripeConnectAccountModel.find(query);
  }

  public async getConnectAccount(sourceId?: Types.ObjectId, type?: string, teamId?: string | Types.ObjectId) {
    if (type === 'team_account' || type === 'team') return this.stripeConnectAccountModel.findOne({ type: 'team_account', teamId, status: { $ne: 'closed' } });
    return this.stripeConnectAccountModel.findOne({ sourceId, type: 'performer_account', status: { $ne: 'closed' } });
  }

  public async getAccountPublicInfo(sourceId?: Types.ObjectId, type?: string, teamId?: string | Types.ObjectId) {
    const account = type === 'team_account' ? await this.stripeConnectAccountModel.findOne({ type: 'team_account', teamId, status: { $ne: 'closed' } })
      : await this.stripeConnectAccountModel.findOne({ sourceId, type: 'performer_account', status: { $ne: 'closed' } });
    return new StripeDto(account).toResponse(false);
  }

  public async getConnectAccountByAccountId(accountId: Types.ObjectId) {
    return this.stripeConnectAccountModel.findOne({ accountId, status: { $ne: 'closed' } });
  }

  public async getAccountsPublicInfo(stripeAccountIds?: string[] | Types.ObjectId[]) {
    const accounts = await this.stripeConnectAccountModel.find({ accountId: { $in: stripeAccountIds }, status: { $ne: 'closed' } });
    return accounts.map((account) => new StripeDto(account).toResponse(false));
  }

  public async reConnectAccount(user: PerformerDto, payload: ConnectAccountPayload, businessType: string): Promise<any> {
    const { type, teamId } = payload;
    if (type === 'team' || type === 'team_account') {
      await this.verifyTeamOwnership(teamId, user._id);
    }
    const stripeConnectAccount = await this.getConnectAccount(user._id, type, teamId);

    // REUSE existing account if it exists - generate new account link for SAME account
    if (stripeConnectAccount) {
      const stripe = this.getCredentials();

      // Generate new account link for existing account
      const accountLinks = await stripe.accountLinks.create({
        account: stripeConnectAccount.accountId,
        refresh_url: type === 'team'
          ? `${process.env.USER_URL}/team/manager/${teamId}`
          : `${process.env.USER_URL}/banking`,
        return_url: type === 'team'
          ? `${process.env.USER_URL}/team/manager/${teamId}`
          : `${process.env.USER_URL}/banking`,
        type: 'account_onboarding',
        collection_options: { fields: 'currently_due' }
      });

      return { url: accountLinks.url };
    }

    // Only create new account if none exists
    if (businessType === 'non_profit') {
      return this.createNonprofitConnectAccount(user, payload);
    }
    if (type === 'team' || businessType === 'company') {
      return this.createBusinessConnectAccount(user, payload);
    }
    return this.createIndividualConnectAccount(user, payload);
  }

  public async createIndividualConnectAccount(user: PerformerDto, payload: ConnectAccountPayload) {
    let createdStripeAccountId: string | null = null;
    let createdDbRecordId: any = null;
    let lockAcquired = false;

    try {
      const { type, teamId } = payload;
      if (type === 'team' || type === 'team_account') {
        await this.verifyTeamOwnership(teamId, user._id);
      }
      if (user?.schoolName && type === 'performer_account') {
        throw new HttpException('School-affiliated athletes must use a team account for Stripe Connect. Please set up a team and connect through your team page.', 403);
      }

      // Check for existing account to prevent duplicates
      const existingAccount = await this.getConnectAccount(user._id, type, teamId);
      if (existingAccount) {
        // If account exists and is in pending_setup, return new account link
        if (existingAccount.status === 'pending_setup') {
          const stripe = this.getCredentials();
          const accountLinks = await stripe.accountLinks.create({
            account: existingAccount.accountId,
            refresh_url: type === 'team' ? `${process.env.USER_URL}/team/manager/${teamId}` : `${process.env.USER_URL}/banking`,
            return_url: type === 'team' ? `${process.env.USER_URL}/team/manager/${teamId}` : `${process.env.USER_URL}/banking`,
            type: 'account_onboarding',
            collection_options: {
              fields: 'eventually_due'
            }
          });
          return accountLinks;
        }
        // Account already exists and is not pending, throw error
        throw new HttpException('Stripe account already exists. Please use the reconnect option if you need to update your account.', 400);
      }

      // Acquire distributed lock using MongoDB atomic operation to prevent race conditions
      // This prevents duplicate account creation when multiple requests arrive simultaneously
      const lockQuery = type === 'team'
        ? { teamId, type: 'team_account', status: 'creating' }
        : { sourceId: user._id, type: 'performer_account', status: 'creating' };

      const lockResult = await this.stripeConnectAccountModel.findOneAndUpdate(
        {
          ...(type === 'team' ? { teamId } : { sourceId: user._id }),
          type: type === 'team' ? 'team_account' : 'performer_account'
        },
        {
          $setOnInsert: {
            ...lockQuery,
            accountId: null, // null so sparse unique index is not violated during concurrent creates
            source: 'performer',
            sourceId: user._id,
            business_type: 'individual',
            createdAt: new Date()
          }
        },
        { upsert: true, new: true, includeResultMetadata: true }
      );

      // Check if we acquired the lock (we inserted) or if another request already exists
      if (!lockResult.lastErrorObject?.upserted) {
        // Another request is already creating an account or account exists
        const existingRecord = await this.stripeConnectAccountModel.findOne({
          ...(type === 'team' ? { teamId } : { sourceId: user._id }),
          type: type === 'team' ? 'team_account' : 'performer_account',
          status: { $ne: 'closed' }
        });

        if (existingRecord && existingRecord.status === 'creating') {
          // If the lock is older than 5 minutes, it's likely stale - clean it up
          const lockAge = Date.now() - new Date(existingRecord.createdAt).getTime();
          if (lockAge > 5 * 60 * 1000) {
            await this.stripeConnectAccountModel.deleteOne({ _id: existingRecord._id });
            throw new HttpException('Previous account creation timed out. Please try again.', 409);
          }
          throw new HttpException('Account creation is already in progress. Please wait a moment and try again.', 409);
        }
        if (existingRecord) {
          // Return new account link for existing account
          const stripe = this.getCredentials();
          const accountLinks = await stripe.accountLinks.create({
            account: existingRecord.accountId,
            refresh_url: type === 'team' ? `${process.env.USER_URL}/team/manager/${teamId}` : `${process.env.USER_URL}/banking`,
            return_url: type === 'team' ? `${process.env.USER_URL}/team/manager/${teamId}` : `${process.env.USER_URL}/banking`,
            type: 'account_onboarding',
            collection_options: { fields: 'eventually_due' }
          });
          return accountLinks;
        }
      }

      lockAcquired = true;
      createdDbRecordId = lockResult.value?._id;

      const stripe = this.getCredentials();
      const team = type === 'team' ? await this.teamService.findById(teamId) : null;

      if (type === 'team' && !team) {
        throw new HttpException('Team not found', 404);
      }

      const statementDescriptor = type === 'team' ? StringHelper.truncate(`BSTR ${team?.name || team?.slug || 'Team'} `, 22) : StringHelper.truncate(`BOOSTER ${user.firstName} ${user.lastName}`, 22);

      // Create a connected account for resources
      const account = await stripe.accounts.create({
        type: 'express',
        email: user.email,
        country: user.country === 'UK' ? 'GB' : user.country,
        business_type: 'individual',
        individual: {
          last_name: user?.lastName,
          first_name: user?.firstName
        },
        business_profile: {
          url: type === 'team' && team ? `${process.env.USER_URL}${getTeamLinkProps(team).as}/${team.slug}` : process.env.DOMAIN,
          name: type === 'team' ? `${team.name}` : `${user.firstName} ${user.lastName}`,
          mcc: '5818',
          product_description: type === 'team'
            ? 'Sports team digital content subscription platform. Fans purchase subscriptions and tips to support their favorite teams and access exclusive content including videos, photos, and live streams.'
            : 'Athlete digital content subscription platform. Fans purchase subscriptions and tips to support their favorite athletes and access exclusive content including videos, photos, and live streams.'
        },
        capabilities: {
          transfers: { requested: true },
          card_payments: { requested: true }
        },
        settings: {
          payments: {
            statement_descriptor: statementDescriptor.replace(/[,.']/g, '')
          },
          payouts: {
            statement_descriptor: statementDescriptor.replace(/[,.']/g, ''),
            schedule: {
              interval: 'manual'
            }
          }
        },
        // owner of the team's account is coach or manager => source still is "performer"
        metadata: {
          sourceId: user._id.toString(),
          source: 'performer',
          type,
          teamId
        }
      });
      createdStripeAccountId = account.id;

      // Create an account link
      const accountLinks = await stripe.accountLinks.create({
        account: account.id,
        refresh_url: type === 'team' ? `${process.env.USER_URL}/${getTeamLinkProps(team).as}/manager/${team.slug || team._id}?processing=true` : `${process.env.USER_URL}/banking?processing=true`,
        return_url: type === 'team' ? `${process.env.USER_URL}/${getTeamLinkProps(team).as}/manager/${team.slug || team._id}?processing=true` : `${process.env.USER_URL}/banking?processing=true`,
        type: 'account_onboarding',
        collection_options: {
          fields: 'eventually_due'
        }
      });

      // Update the lock record with actual Stripe account data (replaces 'creating' status)
      await this.stripeConnectAccountModel.updateOne(
        { _id: createdDbRecordId },
        {
          $set: {
            accountId: account.id,
            source: 'performer',
            sourceId: user._id,
            type: type === 'team' ? 'team_account' : 'performer_account',
            business_type: 'individual',
            teamId: type === 'team' ? teamId : null,
            payoutsEnabled: false,
            chargesEnabled: false,
            detailsSubmitted: false,
            status: 'pending_setup',
            metaData: account,
            updatedAt: new Date()
          }
        }
      );

      // Update performer/team with account ID and status
      if (type === 'team') {
        const updateResult = await this.teamService.updateOne(
          { _id: teamId },
          {
            $set: {
              stripeAccountId: account.id,
              stripeStatus: 'pending_setup',
              isStripeConnected: false,
              updatedAt: new Date()
            }
          }
        );
        if (!updateResult) {
          throw new Error('Failed to update team with Stripe account information');
        }
      } else {
        const updateResult = await this.performerService.updateOne(
          { _id: user._id },
          {
            $set: {
              stripeAccountId: account.id,
              stripeStatus: 'pending_setup',
              stripeConnected: false,
              updatedAt: new Date()
            }
          }
        );
        if (!updateResult) {
          throw new Error('Failed to update performer with Stripe account information');
        }
      }

      return accountLinks;
    } catch (e) {
      // Determine failure stage and rollback status
      // eslint-disable-next-line no-nested-ternary
      const failureStage = createdStripeAccountId ? (createdDbRecordId ? 'db_save' : 'stripe_create') : 'stripe_create';
      let rollbackStatus: 'not_needed' | 'pending' | 'completed' | 'failed' = 'not_needed';
      let rollbackError: string | undefined;

      // Rollback on error: clean up created resources
      if (createdStripeAccountId) {
        rollbackStatus = 'pending';
        try {
          const stripe = this.getCredentials();
          await stripe.accounts.del(createdStripeAccountId);
          rollbackStatus = 'completed';
        } catch (deleteError) {
          rollbackStatus = 'failed';
          rollbackError = deleteError?.message || 'Failed to delete Stripe account';
          console.error('Failed to delete Stripe account during rollback:', createdStripeAccountId, deleteError);
        }
      }

      // Always clean up the lock/DB record if we acquired the lock
      if (lockAcquired && createdDbRecordId) {
        try {
          await this.stripeConnectAccountModel.deleteOne({ _id: createdDbRecordId });
        } catch (deleteError) {
          rollbackError = (rollbackError ? `${rollbackError}; ` : '') + (deleteError?.message || 'Failed to delete DB record');
          console.error('Failed to delete DB record during rollback:', createdDbRecordId, deleteError);
        }
      }

      // Log the failure for debugging and recovery
      await this.logConnectFailure({
        performerId: payload.type !== 'team' ? user._id.toString() : undefined,
        teamId: payload.type === 'team' ? payload.teamId : undefined,
        userId: user._id.toString(),
        stripeAccountId: createdStripeAccountId || undefined,
        accountType: 'individual',
        failureStage,
        errorCode: e?.code || e?.statusCode?.toString(),
        errorMessage: e?.raw?.message || e?.message || 'Unknown error',
        requestPayload: { type: payload.type, teamId: payload.teamId, businessType: payload.businessType },
        stripeError: e?.raw ? { type: e?.type, code: e?.code, message: e?.raw?.message } : undefined,
        rollbackStatus,
        rollbackError
      });

      // Throw user-friendly error
      const errorMessage = e?.raw?.message || e?.message || e?.response || 'Create a connect account on Stripe error, please try again later';
      throw new HttpException(errorMessage, e?.statusCode || e?.status || 400);
    }
  }

  public async createBusinessConnectAccount(user: PerformerDto, payload: ConnectAccountPayload) {
    let createdStripeAccountId: string | null = null;
    let createdDbRecordId: any = null;
    let lockAcquired = false;

    try {
      const { type, teamId } = payload;
      if (type === 'team' || type === 'team_account') {
        await this.verifyTeamOwnership(teamId, user._id);
      }
      if (user?.schoolName && type === 'performer_account') {
        throw new HttpException('School-affiliated athletes must use a team account for Stripe Connect. Please set up a team and connect through your team page.', 403);
      }

      // Check for existing account to prevent duplicates
      const existingAccount = await this.getConnectAccount(user._id, type, teamId);
      if (existingAccount) {
        // If account exists and is in pending_setup, return new account link
        if (existingAccount.status === 'pending_setup') {
          const stripe = this.getCredentials();
          const accountLinks = await stripe.accountLinks.create({
            account: existingAccount.accountId,
            refresh_url: type === 'team' ? `${process.env.USER_URL}/team/manager/${teamId}` : `${process.env.USER_URL}/banking`,
            return_url: type === 'team' ? `${process.env.USER_URL}/team/manager/${teamId}` : `${process.env.USER_URL}/banking`,
            type: 'account_onboarding',
            collection_options: {
              fields: 'eventually_due'
            }
          });
          return accountLinks;
        }
        // Account already exists and is not pending, throw error
        throw new HttpException('Stripe account already exists. Please use the reconnect option if you need to update your account.', 400);
      }

      // Acquire distributed lock using MongoDB atomic operation to prevent race conditions
      // This prevents duplicate account creation when multiple requests arrive simultaneously
      const lockQuery = type === 'team'
        ? { teamId, type: 'team_account', status: 'creating' }
        : { sourceId: user._id, type: 'performer_account', status: 'creating' };

      const lockResult = await this.stripeConnectAccountModel.findOneAndUpdate(
        {
          ...(type === 'team' ? { teamId } : { sourceId: user._id }),
          type: type === 'team' ? 'team_account' : 'performer_account'
        },
        {
          $setOnInsert: {
            ...lockQuery,
            accountId: null, // null so sparse unique index is not violated during concurrent creates
            source: 'performer',
            sourceId: user._id,
            business_type: 'company',
            createdAt: new Date()
          }
        },
        { upsert: true, new: true, includeResultMetadata: true }
      );

      // Check if we acquired the lock (we inserted) or if another request already exists
      if (!lockResult.lastErrorObject?.upserted) {
        // Another request is already creating an account or account exists
        const existingRecord = await this.stripeConnectAccountModel.findOne({
          ...(type === 'team' ? { teamId } : { sourceId: user._id }),
          type: type === 'team' ? 'team_account' : 'performer_account',
          status: { $ne: 'closed' }
        });

        if (existingRecord && existingRecord.status === 'creating') {
          // If the lock is older than 5 minutes, it's likely stale - clean it up
          const lockAge = Date.now() - new Date(existingRecord.createdAt).getTime();
          if (lockAge > 5 * 60 * 1000) {
            await this.stripeConnectAccountModel.deleteOne({ _id: existingRecord._id });
            throw new HttpException('Previous account creation timed out. Please try again.', 409);
          }
          throw new HttpException('Account creation is already in progress. Please wait a moment and try again.', 409);
        }
        if (existingRecord) {
          // Return new account link for existing account
          const stripe = this.getCredentials();
          const accountLinks = await stripe.accountLinks.create({
            account: existingRecord.accountId,
            refresh_url: type === 'team' ? `${process.env.USER_URL}/team/manager/${teamId}` : `${process.env.USER_URL}/banking`,
            return_url: type === 'team' ? `${process.env.USER_URL}/team/manager/${teamId}` : `${process.env.USER_URL}/banking`,
            type: 'account_onboarding',
            collection_options: { fields: 'eventually_due' }
          });
          return accountLinks;
        }
      }

      lockAcquired = true;
      createdDbRecordId = lockResult.value?._id;

      const stripe = this.getCredentials();
      const team = type === 'team' ? await this.teamService.findById(teamId) : null;

      if (type === 'team' && !team) {
        throw new HttpException('Team not found', 404);
      }

      const statementDescriptor = type === 'team' ? StringHelper.truncate(`BSTR ${team?.name || team?.slug || 'Team'}`, 22) : StringHelper.truncate(`BOOSTER ${user.firstName} ${user.lastName}`, 22);

      // Create a connected account for model
      const account = await stripe.accounts.create({
        type: 'express',
        email: user.email,
        country: user.country === 'UK' ? 'GB' : user.country,
        business_type: 'company',
        business_profile: {
          url: type === 'team' && team ? `${process.env.USER_URL}${getTeamLinkProps(team).as}/${team.slug}` : process.env.DOMAIN,
          name: type === 'team' ? `${team.name}` : `${user.firstName} ${user.lastName}`,
          mcc: '5818',
          product_description: type === 'team'
            ? 'Youth sports fan engagement and fundraising platform. Supporters purchase subscriptions and make contributions to support teams and access exclusive content including videos, photos, and live streams.'
            : 'Athlete digital content subscription platform. Fans purchase subscriptions and tips to support their favorite athletes and access exclusive content including videos, photos, and live streams.'
        },
        capabilities: {
          transfers: { requested: true },
          card_payments: { requested: true }
        },
        settings: {
          payments: {
            statement_descriptor: statementDescriptor.replace(/[,.']/g, '')
          },
          payouts: {
            statement_descriptor: statementDescriptor.replace(/[,.']/g, ''),
            schedule: {
              interval: 'manual'
            }
          }
        },
        metadata: {
          sourceId: user._id.toString(),
          source: 'performer',
          type,
          teamId
        }
      });
      createdStripeAccountId = account.id;

      // Create an account link
      const accountLinks = await stripe.accountLinks.create({
        account: account.id,
        refresh_url: type === 'team' ? `${process.env.USER_URL}/${getTeamLinkProps(team).as}/manager/${team.slug || team._id}?processing=true` : `${process.env.USER_URL}/banking?processing=true`,
        return_url: type === 'team' ? `${process.env.USER_URL}/${getTeamLinkProps(team).as}/manager/${team.slug || team._id}?processing=true` : `${process.env.USER_URL}/banking?processing=true`,
        type: 'account_onboarding',
        collection_options: {
          fields: 'eventually_due'
        }
      });

      // Update the lock record with actual Stripe account data (replaces 'creating' status)
      await this.stripeConnectAccountModel.updateOne(
        { _id: createdDbRecordId },
        {
          $set: {
            accountId: account.id,
            source: 'performer',
            sourceId: user._id,
            type: type === 'team' ? 'team_account' : 'performer_account',
            business_type: 'company',
            teamId: type === 'team' ? teamId : null,
            payoutsEnabled: false,
            chargesEnabled: false,
            detailsSubmitted: false,
            status: 'pending_setup',
            metaData: account,
            updatedAt: new Date()
          }
        }
      );

      // Update performer/team with account ID and status
      if (type === 'team') {
        const updateResult = await this.teamService.updateOne(
          { _id: teamId },
          {
            $set: {
              stripeAccountId: account.id,
              stripeStatus: 'pending_setup',
              isStripeConnected: false,
              updatedAt: new Date()
            }
          }
        );
        if (!updateResult) {
          throw new Error('Failed to update team with Stripe account information');
        }
      } else {
        const updateResult = await this.performerService.updateOne(
          { _id: user._id },
          {
            $set: {
              stripeAccountId: account.id,
              stripeStatus: 'pending_setup',
              stripeConnected: false,
              updatedAt: new Date()
            }
          }
        );
        if (!updateResult) {
          throw new Error('Failed to update performer with Stripe account information');
        }
      }

      return accountLinks;
    } catch (e) {
      // Determine failure stage and rollback status
      // eslint-disable-next-line no-nested-ternary
      const failureStage = createdStripeAccountId ? (createdDbRecordId ? 'db_save' : 'stripe_create') : 'stripe_create';
      let rollbackStatus: 'not_needed' | 'pending' | 'completed' | 'failed' = 'not_needed';
      let rollbackError: string | undefined;

      // Rollback on error: clean up created resources
      if (createdStripeAccountId) {
        rollbackStatus = 'pending';
        try {
          const stripe = this.getCredentials();
          await stripe.accounts.del(createdStripeAccountId);
          rollbackStatus = 'completed';
        } catch (deleteError) {
          rollbackStatus = 'failed';
          rollbackError = deleteError?.message || 'Failed to delete Stripe account';
          console.error('Failed to delete Stripe account during rollback:', createdStripeAccountId, deleteError);
        }
      }

      // Always clean up the lock/DB record if we acquired the lock
      if (lockAcquired && createdDbRecordId) {
        try {
          await this.stripeConnectAccountModel.deleteOne({ _id: createdDbRecordId });
        } catch (deleteError) {
          rollbackError = (rollbackError ? `${rollbackError}; ` : '') + (deleteError?.message || 'Failed to delete DB record');
          console.error('Failed to delete DB record during rollback:', createdDbRecordId, deleteError);
        }
      }

      // Log the failure for debugging and recovery
      await this.logConnectFailure({
        performerId: payload.type !== 'team' ? user._id.toString() : undefined,
        teamId: payload.type === 'team' ? payload.teamId : undefined,
        userId: user._id.toString(),
        stripeAccountId: createdStripeAccountId || undefined,
        accountType: 'business',
        failureStage,
        errorCode: e?.code || e?.statusCode?.toString(),
        errorMessage: e?.raw?.message || e?.message || 'Unknown error',
        requestPayload: { type: payload.type, teamId: payload.teamId, businessType: payload.businessType },
        stripeError: e?.raw ? { type: e?.type, code: e?.code, message: e?.raw?.message } : undefined,
        rollbackStatus,
        rollbackError
      });

      // Throw user-friendly error
      const errorMessage = e?.raw?.message || e?.message || e?.response || 'Create a connect account on Stripe error, please try again later';
      throw new HttpException(errorMessage, e?.statusCode || e?.status || 400);
    }
  }

  public async createNonprofitConnectAccount(user: PerformerDto, payload: ConnectAccountPayload) {
    let createdStripeAccountId: string | null = null;
    let createdDbRecordId: any = null;
    let lockAcquired = false;

    try {
      const { type, teamId } = payload;
      if (type === 'team' || type === 'team_account') {
        await this.verifyTeamOwnership(teamId, user._id);
      }
      if (user?.schoolName && type === 'performer_account') {
        throw new HttpException('School-affiliated athletes must use a team account for Stripe Connect. Please set up a team and connect through your team page.', 403);
      }

      // Check for existing account to prevent duplicates
      const existingAccount = await this.getConnectAccount(user._id, type, teamId);
      if (existingAccount) {
        if (existingAccount.status === 'pending_setup') {
          const stripe = this.getCredentials();
          const accountLinks = await stripe.accountLinks.create({
            account: existingAccount.accountId,
            refresh_url: type === 'team' ? `${process.env.USER_URL}/team/manager/${teamId}` : `${process.env.USER_URL}/banking`,
            return_url: type === 'team' ? `${process.env.USER_URL}/team/manager/${teamId}` : `${process.env.USER_URL}/banking`,
            type: 'account_onboarding',
            collection_options: {
              fields: 'eventually_due'
            }
          });
          return accountLinks;
        }
        throw new HttpException('Stripe account already exists. Please use the reconnect option if you need to update your account.', 400);
      }

      // Acquire distributed lock
      const lockQuery = type === 'team'
        ? { teamId, type: 'team_account', status: 'creating' }
        : { sourceId: user._id, type: 'performer_account', status: 'creating' };

      const lockResult = await this.stripeConnectAccountModel.findOneAndUpdate(
        {
          ...(type === 'team' ? { teamId } : { sourceId: user._id }),
          type: type === 'team' ? 'team_account' : 'performer_account'
        },
        {
          $setOnInsert: {
            ...lockQuery,
            accountId: null,
            source: 'performer',
            sourceId: user._id,
            business_type: 'non_profit',
            createdAt: new Date()
          }
        },
        { upsert: true, new: true, includeResultMetadata: true }
      );

      if (!lockResult.lastErrorObject?.upserted) {
        const existingRecord = await this.stripeConnectAccountModel.findOne({
          ...(type === 'team' ? { teamId } : { sourceId: user._id }),
          type: type === 'team' ? 'team_account' : 'performer_account',
          status: { $ne: 'closed' }
        });

        if (existingRecord && existingRecord.status === 'creating') {
          const lockAge = Date.now() - new Date(existingRecord.createdAt).getTime();
          if (lockAge > 5 * 60 * 1000) {
            await this.stripeConnectAccountModel.deleteOne({ _id: existingRecord._id });
            throw new HttpException('Previous account creation timed out. Please try again.', 409);
          }
          throw new HttpException('Account creation is already in progress. Please wait a moment and try again.', 409);
        }
        if (existingRecord) {
          const stripe = this.getCredentials();
          const accountLinks = await stripe.accountLinks.create({
            account: existingRecord.accountId,
            refresh_url: type === 'team' ? `${process.env.USER_URL}/team/manager/${teamId}` : `${process.env.USER_URL}/banking`,
            return_url: type === 'team' ? `${process.env.USER_URL}/team/manager/${teamId}` : `${process.env.USER_URL}/banking`,
            type: 'account_onboarding',
            collection_options: { fields: 'eventually_due' }
          });
          return accountLinks;
        }
      }

      lockAcquired = true;
      createdDbRecordId = lockResult.value?._id;

      const stripe = this.getCredentials();
      const team = type === 'team' ? await this.teamService.findById(teamId) : null;

      if (type === 'team' && !team) {
        throw new HttpException('Team not found', 404);
      }

      const statementDescriptor = type === 'team' ? StringHelper.truncate(`BSTR ${team?.name || team?.slug || 'Team'}`, 22) : StringHelper.truncate(`BOOSTER ${user.firstName} ${user.lastName}`, 22);

      const account = await stripe.accounts.create({
        type: 'express',
        email: user.email,
        country: user.country === 'UK' ? 'GB' : user.country,
        business_type: 'non_profit',
        business_profile: {
          url: type === 'team' && team ? `${process.env.USER_URL}${getTeamLinkProps(team).as}/${team.slug}` : process.env.DOMAIN,
          name: type === 'team' ? `${team.name}` : `${user.firstName} ${user.lastName}`,
          mcc: '8398',
          product_description: type === 'team'
            ? 'Nonprofit youth sports fundraising platform. Supporters make contributions and purchase subscriptions to support athletic programs, with access to team updates, photos, videos, and live event streams.'
            : 'Nonprofit athlete fundraising platform. Supporters make contributions and purchase subscriptions to support athletes, with access to exclusive content including videos, photos, and live streams.'
        },
        capabilities: {
          transfers: { requested: true },
          card_payments: { requested: true }
        },
        settings: {
          payments: {
            statement_descriptor: statementDescriptor.replace(/[,.']/g, '')
          },
          payouts: {
            statement_descriptor: statementDescriptor.replace(/[,.']/g, ''),
            schedule: {
              interval: 'manual'
            }
          }
        },
        metadata: {
          sourceId: user._id.toString(),
          source: 'performer',
          type,
          teamId
        }
      });
      createdStripeAccountId = account.id;

      const accountLinks = await stripe.accountLinks.create({
        account: account.id,
        refresh_url: type === 'team' ? `${process.env.USER_URL}/${getTeamLinkProps(team).as}/manager/${team.slug || team._id}?processing=true` : `${process.env.USER_URL}/banking?processing=true`,
        return_url: type === 'team' ? `${process.env.USER_URL}/${getTeamLinkProps(team).as}/manager/${team.slug || team._id}?processing=true` : `${process.env.USER_URL}/banking?processing=true`,
        type: 'account_onboarding',
        collection_options: {
          fields: 'eventually_due'
        }
      });

      await this.stripeConnectAccountModel.updateOne(
        { _id: createdDbRecordId },
        {
          $set: {
            accountId: account.id,
            source: 'performer',
            sourceId: user._id,
            type: type === 'team' ? 'team_account' : 'performer_account',
            business_type: 'non_profit',
            teamId: type === 'team' ? teamId : null,
            payoutsEnabled: false,
            chargesEnabled: false,
            detailsSubmitted: false,
            status: 'pending_setup',
            metaData: account,
            updatedAt: new Date()
          }
        }
      );

      if (type === 'team') {
        const updateResult = await this.teamService.updateOne(
          { _id: teamId },
          {
            $set: {
              stripeAccountId: account.id,
              stripeStatus: 'pending_setup',
              isStripeConnected: false,
              updatedAt: new Date()
            }
          }
        );
        if (!updateResult) {
          throw new Error('Failed to update team with Stripe account information');
        }
      } else {
        const updateResult = await this.performerService.updateOne(
          { _id: user._id },
          {
            $set: {
              stripeAccountId: account.id,
              stripeStatus: 'pending_setup',
              stripeConnected: false,
              updatedAt: new Date()
            }
          }
        );
        if (!updateResult) {
          throw new Error('Failed to update performer with Stripe account information');
        }
      }

      return accountLinks;
    } catch (e) {
      // eslint-disable-next-line no-nested-ternary
      const failureStage = createdStripeAccountId ? (createdDbRecordId ? 'db_save' : 'stripe_create') : 'stripe_create';
      let rollbackStatus: 'not_needed' | 'pending' | 'completed' | 'failed' = 'not_needed';
      let rollbackError: string | undefined;

      if (createdStripeAccountId) {
        rollbackStatus = 'pending';
        try {
          const stripe = this.getCredentials();
          await stripe.accounts.del(createdStripeAccountId);
          rollbackStatus = 'completed';
        } catch (deleteError) {
          rollbackStatus = 'failed';
          rollbackError = deleteError?.message || 'Failed to delete Stripe account';
          console.error('Failed to delete Stripe account during rollback:', createdStripeAccountId, deleteError);
        }
      }

      if (lockAcquired && createdDbRecordId) {
        try {
          await this.stripeConnectAccountModel.deleteOne({ _id: createdDbRecordId });
        } catch (deleteError) {
          rollbackError = (rollbackError ? `${rollbackError}; ` : '') + (deleteError?.message || 'Failed to delete DB record');
          console.error('Failed to delete DB record during rollback:', createdDbRecordId, deleteError);
        }
      }

      await this.logConnectFailure({
        performerId: payload.type !== 'team' ? user._id.toString() : undefined,
        teamId: payload.type === 'team' ? payload.teamId : undefined,
        userId: user._id.toString(),
        stripeAccountId: createdStripeAccountId || undefined,
        accountType: 'non_profit',
        failureStage,
        errorCode: e?.code || e?.statusCode?.toString(),
        errorMessage: e?.raw?.message || e?.message || 'Unknown error',
        requestPayload: { type: payload.type, teamId: payload.teamId, businessType: payload.businessType },
        stripeError: e?.raw ? { type: e?.type, code: e?.code, message: e?.raw?.message } : undefined,
        rollbackStatus,
        rollbackError
      });

      const errorMessage = e?.raw?.message || e?.message || e?.response || 'Create a connect account on Stripe error, please try again later';
      throw new HttpException(errorMessage, e?.statusCode || e?.status || 400);
    }
  }

  public async getBalanceConnectAccount(accountId: string) {
    try {
      const stripe = this.getCredentials();
      const stripeConnectAccount = await this.stripeConnectAccountModel.findOne({ accountId, status: { $ne: 'closed' } });
      if (!stripeConnectAccount) {
        throw new NotFoundException('Account was not found');
      }
      const balance = await stripe.balance.retrieve({
        stripeAccount: accountId // Connected account ID
      });
      return {
        total: Number(balance?.instant_available[0]?.amount || 0) / 100,
        available: Number(balance?.available?.[0]?.amount || 0) / 100,
        pending: Number(balance?.pending[0]?.amount || 0) / 100
      };
    } catch (e) {
      throw new HttpException(e?.raw?.message || e?.response || 'Get balance Stripe Connect Account error, please try again later', 400);
    }
  }

  /**
   * Determines Stripe account status based on Stripe account object
   * @param account Stripe account object from API
   * @returns Status string: 'active' | 'restricted' | 'rejected' | 'pending_setup'
   */
  public determineStripeStatus(account: any): string {
    // Check for rejection
    if (account.requirements?.disabled_reason) {
      const reason = account.requirements.disabled_reason;
      if (reason.includes('rejected')) {
        return 'rejected';
      }
    }

    // Check for requirements
    const currentlyDue = account.requirements?.currently_due || [];
    const pastDue = account.requirements?.past_due || [];
    const hasRequirements = currentlyDue.length > 0 || pastDue.length > 0;

    // Active: Payouts enabled, charges enabled, no requirements
    if (
      account.payouts_enabled
      && account.charges_enabled
      && !hasRequirements
    ) {
      return 'active';
    }

    // Restricted: Has requirements
    if (hasRequirements) {
      return 'restricted';
    }

    // Default: Still setting up
    return 'pending_setup';
  }

  /**
   * Validates that a connect account is ready to receive payments
   * @param connectAccount Stripe connect account record
   * @param entityName Name for error message (e.g., "This creator" or team name)
   * @throws HttpException if account not ready
   */
  public validatePayoutReadiness(
    connectAccount: any,
    entityName = 'This creator'
  ): void {
    if (!connectAccount) {
      throw new HttpException(
        `${entityName} hasn't connected their Stripe account yet. Please ask them to complete their banking setup.`,
        404
      );
    }

    if (!connectAccount.payoutsEnabled) {
      throw new HttpException(
        `${entityName}'s Stripe account is not yet ready to receive payments. They need to complete additional verification steps.`,
        400
      );
    }

    if (connectAccount.status === 'restricted') {
      throw new HttpException(
        `${entityName}'s Stripe account requires additional information before accepting payments. They have been notified to complete their setup.`,
        400
      );
    }

    if (connectAccount.status === 'rejected') {
      throw new HttpException(
        `${entityName}'s Stripe account is not eligible to receive payments.`,
        403
      );
    }

    if (connectAccount.status !== 'active') {
      throw new HttpException(
        `${entityName}'s Stripe account is ${connectAccount.status}. Payments are temporarily unavailable.`,
        400
      );
    }
  }

  public async retrieveAllConnectAccount() {
    try {
      const stripe = this.getCredentials();
      if (!stripe) {
        throw new HttpException('Stripe credentials not found', 500);
      }
      const stripeConnectAccounts = await this.stripeConnectAccountModel.find();
      if (!stripeConnectAccounts.length) {
        throw new HttpException('No connected accounts found', 404);
      }
      // eslint-disable-next-line no-restricted-syntax
      await Promise.all(
        stripeConnectAccounts.map(async (account) => {
          try {
            const data = await stripe.accounts.retrieve(account.accountId);

            // Determine status from Stripe account data
            const newStatus = this.determineStripeStatus(data);
            const isConnected = newStatus === 'active';

            // Update StripeConnectAccount record
            const updatedFields = {
              payoutsEnabled: data.payouts_enabled,
              chargesEnabled: data.charges_enabled,
              detailsSubmitted: data.details_submitted,
              status: newStatus,
              metaData: data,
              updatedAt: new Date()
            };
            Object.assign(account, updatedFields);
            await account.save();

            // Prepare update data - teams use isStripeConnected, performers use stripeConnected
            const isTeam = account.type === 'team' || account.type === 'team_account';
            const connectedField = isTeam ? 'isStripeConnected' : 'stripeConnected';
            const updateData: any = {
              [connectedField]: isConnected,
              stripeStatus: newStatus,
              updatedAt: new Date()
            };

            // Store requirements for debugging if present
            if (data.requirements && (
              data.requirements.currently_due?.length > 0
              || data.requirements.past_due?.length > 0
            )) {
              updateData.lastStripeRequirements = {
                currently_due: data.requirements.currently_due,
                past_due: data.requirements.past_due,
                disabled_reason: data.requirements.disabled_reason,
                updatedAt: new Date()
              };
            }

            // Update performer or team
            if (isTeam) {
              await this.teamService.updateOne(
                { _id: account.teamId || account.sourceId },
                { $set: updateData }
              );
            } else {
              await this.performerService.updateOne(
                { _id: account.sourceId },
                { $set: updateData }
              );
            }
          } catch (e) {
            // Only downgrade status for permanent account errors (not found, rejected)
            // Skip for transient errors (rate limits, network timeouts, Stripe outages)
            const isAccountGone = e?.statusCode === 404 || e?.code === 'account_invalid';
            if (isAccountGone) {
              if (account.type === 'team' || account.type === 'team_account') {
                await this.teamService.updateOne(
                  { _id: account.teamId || account.sourceId },
                  {
                    $set: {
                      isStripeConnected: false,
                      stripeStatus: 'rejected',
                      updatedAt: new Date()
                    }
                  }
                );
              } else {
                await this.performerService.updateOne(
                  { _id: account.sourceId },
                  {
                    $set: {
                      stripeConnected: false,
                      stripeStatus: 'rejected',
                      updatedAt: new Date()
                    }
                  }
                );
              }
            }
          }
        })
      );
      return stripeConnectAccounts;
    } catch (e) {
      throw new HttpException(
        e?.raw?.message || 'Error retrieving all connected accounts',
        400
      );
    }
  }

  public async retrieveConnectAccount(user: PerformerDto, req: ConnectAccountPayload) {
    try {
      if (req.type === 'team' || req.type === 'team_account') {
        await this.verifyTeamOwnership(req.teamId, user._id);
      }

      const query = {
        status: { $ne: 'closed' }
      } as any;

      if (req.teamId && req.teamId !== 'undefined') {
        query.teamId = req.teamId;
      }
      if (req.type) {
        query.type = req.type;
      }

      if (req.type === 'performer_account') {
        query.sourceId = user._id;
      }
      const stripe = this.getCredentials();
      const stripeConnectAccount = await this.stripeConnectAccountModel.findOne(query);
      if (!stripeConnectAccount) {
        if (req.type === 'performer_account') {
          await this.performerService.updateOne({
            _id: user._id
          }, {
            stripeConnected: false
          });
        }
        return false;
        // throw new HttpException('Please connect to Stripe with your account', 404);
      }
      const data = await stripe.accounts.retrieve(stripeConnectAccount.accountId);

      // Determine status from Stripe account data
      const newStatus = this.determineStripeStatus(data);
      const isConnected = newStatus === 'active';

      // Update StripeConnectAccount record
      stripeConnectAccount.payoutsEnabled = data.payouts_enabled; // payout status
      stripeConnectAccount.chargesEnabled = data.charges_enabled; // payment status
      stripeConnectAccount.detailsSubmitted = data.details_submitted;
      stripeConnectAccount.status = newStatus;
      stripeConnectAccount.metaData = data;
      stripeConnectAccount.updatedAt = new Date();
      await stripeConnectAccount.save();

      // Prepare base update data
      const baseUpdateData: any = {
        stripeStatus: newStatus,
        updatedAt: new Date()
      };

      // Store requirements for debugging if present
      if (data.requirements && (
        data.requirements.currently_due?.length > 0
        || data.requirements.past_due?.length > 0
      )) {
        baseUpdateData.lastStripeRequirements = {
          currently_due: data.requirements.currently_due,
          past_due: data.requirements.past_due,
          disabled_reason: data.requirements.disabled_reason,
          updatedAt: new Date()
        };
      }

      // Update performer or team (using correct field name for each)
      if (req.type === 'team' || req.type === 'team_account') {
        await this.teamService.updateOne(
          { _id: req.teamId },
          { $set: { ...baseUpdateData, isStripeConnected: isConnected } }
        );
      } else {
        await this.performerService.updateOne(
          { _id: user._id },
          { $set: { ...baseUpdateData, stripeConnected: isConnected } }
        );
      }

      return stripeConnectAccount;
    } catch (e) {
      // Only downgrade status for permanent account errors (not found, rejected)
      // Skip for transient errors (rate limits, network timeouts, Stripe outages)
      const isAccountGone = e?.statusCode === 404 || e?.code === 'account_invalid';
      if (isAccountGone) {
        if (req.type === 'team' || req.type === 'team_account') {
          await this.teamService.updateOne(
            { _id: req.teamId },
            {
              $set: {
                isStripeConnected: false,
                stripeStatus: 'rejected',
                updatedAt: new Date()
              }
            }
          );
        } else {
          await this.performerService.updateOne(
            { _id: user._id },
            {
              $set: {
                stripeConnected: false,
                stripeStatus: 'rejected',
                updatedAt: new Date()
              }
            }
          );
        }
      }
      throw new HttpException(e?.raw?.message || e?.response || 'Retrieve connected account on Stripe error, please try again later', 400);
    }
  }

  public async updateOne(query: any, params: any, options = {}): Promise<any> {
    return this.stripeConnectAccountModel.updateOne(query, params, options);
  }

  public async getExpressLoginLink(user: UserDto, req: ConnectAccountPayload) {
    try {
      if (req.type === 'team' || req.type === 'team_account') {
        await this.verifyTeamOwnership(req.teamId, user._id);
      }

      const query = {
        status: { $ne: 'closed' }
      } as any;

      if (req.teamId && req.teamId !== 'undefined') {
        query.teamId = req.teamId;
      }
      if (req.type) {
        query.type = req.type;
      }
      if (req.type === 'performer_account') {
        query.sourceId = user._id;
      }

      const stripeConnectAccount = await this.stripeConnectAccountModel.findOne(query);
      if (!stripeConnectAccount || !stripeConnectAccount.accountId) {
        return false;
        // throw new HttpException('Please connect to Stripe with your account', 404);
      }
      const stripe = this.getCredentials();
      const link = await stripe.accounts.createLoginLink(stripeConnectAccount.accountId);
      return link;
    } catch (e) {
      throw new HttpException(e?.raw?.message || e?.response || 'Get Stripe login link error, please try again later', 400);
    }
  }

  // Payout via Stripe connect
  public async createPayout(request: PayoutRequestDto) {
    try {
      const stripe = this.getCredentials();
      const connectAccount = await this.stripeConnectAccountModel.findOne({ sourceId: request.sourceId, type: 'performer_account', status: { $ne: 'closed' } });
      if (!connectAccount) throw new HttpException('This creator hasn\'t connected with Stripe yet!', 404);
      const account = await stripe.accounts.retrieve(connectAccount.accountId);
      if (!account || !account.payouts_enabled) throw new HttpException('Could not payout to this account, please check then try again later', 404);
      // we transfer to model connected account then model payout manual
      const payout = await stripe.transfers.create({
        amount: request.requestTokens * (request.tokenConversionRate || 1) * 100,
        currency: 'usd',
        description: `Payout via request at ${moment(request.createdAt).format('DD/MM/YYYY HH:mm')}`,
        metadata: {
          payoutRequestId: request._id.toString()
        },
        destination: account.id
      });
      return payout;
    } catch (e) {
      throw new HttpException(e?.raw?.message || e?.response || 'Payout error, please try again later', 400);
    }
  }

  public async getVerificationSession(user: UserDto) {
    try {
      const stripe = this.getCredentials();
      const stripeConnectAccount = await this.getConnectAccount(user._id);
      if (stripeConnectAccount) {
        const verificationSession = await stripe.identity.verificationSessions.create({
          type: 'document',
          client_reference_id: stripeConnectAccount.accountId,
          metadata: {
            user_id: user._id.toString(),
            accountId: stripeConnectAccount.accountId
          }
        });
        const clientSecret = verificationSession.client_secret;
        return clientSecret;
      }

      const verificationSession = await stripe.identity.verificationSessions.create({
        type: 'document',
        client_reference_id: user._id.toString(),
        metadata: {
          user_id: user._id.toString()
        }
      });
      const clientSecret = verificationSession.client_secret;
      return clientSecret;
    } catch (e) {
      throw new HttpException(e?.raw?.message || e?.response || 'Get verification session error, please try again later', 400);
    }
  }

  public async createStripeSession(user: UserDto, sessionType: string) {
    try {
      const stripe = this.getCredentials();
      const stripeConnectAccount = await this.getConnectAccount(user._id);
      if (stripeConnectAccount) {
        const stripeSessionPayload: any = {
          account: stripeConnectAccount.accountId
        };
        if (sessionType.includes(STRIPE_SESSION_TYPE.TAX)) {
          stripeSessionPayload.components = {
            tax_settings: {
              enabled: true
            },
            tax_registrations: {
              enabled: true
            }
          };
        }
        if (sessionType === STRIPE_SESSION_TYPE.PAYOUT) {
          stripeSessionPayload.components = {
            payouts: {
              enabled: true,
              features: {
                instant_payouts: true,
                standard_payouts: true,
                edit_payout_schedule: true,
                external_account_collection: true
              }
            },
            account_onboarding: {
              enabled: true,
              features: {
                external_account_collection: true
              }
            },
            payments: {
              enabled: true
            },
            account_management: {
              enabled: true,
              features: { external_account_collection: true }
            },
            notification_banner: {
              enabled: true,
              features: { external_account_collection: true }
            }
          };
        }

        const accountSession = await stripe.accountSessions.create({
          ...stripeSessionPayload
        });
        return accountSession;
      }
      throw new HttpException('Please connect to Stripe with your account', 404);
    } catch (e) {
      throw new HttpException(e?.raw?.message || e?.response || 'Get session error, please try again later', 400);
    }
  }

  public async createIdentityInfo(payload: any) {
    const { object } = payload;
    try {
      const existsIdentity = await this.stripeIdentityModel.findOne({
        sourceId: object?.metadata?.user_id
      });
      if (existsIdentity) {
        return existsIdentity;
      }
      return await this.stripeIdentityModel.create({
        source: 'performer',
        sourceId: object?.metadata?.user_id,
        identityId: object.id,
        metaData: object.metadata,
        url: object.url,
        status: object.status,
        createdAt: new Date(),
        updatedAt: new Date()
      });
    } catch (e) {
      throw new HttpException(e?.raw?.message || e?.response || 'Create identity info error, please try again later', 400);
    }
  }

  public async findCheckoutSessionById(sessionId: string | Types.ObjectId): Promise<any> {
    const session = await this.checkoutSessionModel.findOne({ sessionId });
    if (!session) return null;
    const sessionDto = new CheckoutSessionDto(session);
    return sessionDto.toResponse();
  }

  public async updateCheckoutSession(query: any, params: any, options = {}): Promise<any> {
    return this.checkoutSessionModel.updateOne(query, params, options);
  }

  public async createCheckoutSession(payload: StripeCheckoutSessionPayload, user: UserDto) {
    try {
      // refInfo - payload contain info about reference : product,tip,... payload
      const {
        amount, performerId, refType, refId, refInfo, currencyCode, successUrl
      } = payload;

      const paymentGateway = SettingService.getValueByKey(SETTING_KEYS.PAYMENT_GATEWAY);
      if (!paymentGateway || paymentGateway !== 'stripe') throw new MissingConfigPaymentException();
      const performer = await this.performerService.findById(performerId);
      if (!performer) throw new NotFoundException('Athlete was not found');
      const performerDto = new PerformerDto(performer);

      // Validate performer can receive payments
      const connectAccount = await this.stripeConnectAccountModel.findOne({
        sourceId: performerId,
        type: 'performer_account'
      });
      this.validatePayoutReadiness(connectAccount, performer.name || 'This creator');

      const customer = await this.retrieveCustomer(user);
      if (!customer) throw new NotFoundException('Customer was not found');
      // const existCheckoutSession = await this.paymentService.findOne({ performerId: performer._id, status: 'pending' });
      // if (existCheckoutSession) return existCheckoutSession;

      const stripe = this.getCredentials();
      const commission = performer.commissionPercentage || SettingService.getValueByKey(SETTING_KEYS.PERFORMER_COMMISSION);
      const transaction = await this.updateCheckoutTransaction(performerId, user._id, refId, refInfo, refType);

      const stripeCheckoutPayload: any = {
        ui_mode: 'hosted',
        mode: 'payment',
        client_reference_id: user._id,
        payment_method_types: ['card'],
        saved_payment_method_options: { payment_method_save: 'enabled' },
        automatic_tax: { enabled: true },
        customer: customer?.customerId,
        customer_update: { address: 'auto' },
        billing_address_collection: 'required',
        line_items: [
          {
            quantity: refInfo?.quantity || 1
          }
        ],
        payment_intent_data: {
          metadata: {
            payment_flow: 'checkout-session',
            transactionId: transaction._id.toString(),
            refId,
            refInfo: JSON.stringify(refInfo)
          }
        },
        success_url: successUrl,
        metadata: {
          type: refType,
          transactionId: transaction._id.toString()
        }
      };
      // TIP
      if (refType === CHECKOUT_TYPE.TIP) {
        stripeCheckoutPayload.line_items[0].price_data = {
          currency: currencyCode || 'usd', // Currency of the tip
          product_data: {
            name: refType // Description of the payment (e.g., "Tip")
          },
          unit_amount: amount * 100 // Custom amount in cents (e.g., 500 = $5)
        };
        const stripeFee = Math.round(amount * 100 * 0.029 + 30);
        const stripeFeeCommission = Math.round(stripeFee * (1 - commission));

        stripeCheckoutPayload.payment_intent_data.transfer_data = {
          destination: connectAccount.accountId,
          amount: Math.round(amount * 100 - amount * 100 * commission - stripeFeeCommission)
        };
        // stripeCheckoutPayload.payment_intent_data.application_fee_amount = Math.round(amount * 100 - amount * 100 * commission);
        stripeCheckoutPayload.payment_intent_data.description = `${getPersonName(user)} tip for athlete ${getPersonName(performerDto)} ${amount}$`;
      }
      // Post,Product,Video
      if ([CHECKOUT_TYPE.FEED, CHECKOUT_TYPE.PRODUCT, CHECKOUT_TYPE.VIDEO].includes(refType)) {
        // info of post || product || video
        const productInfo = await this.paymentService.findCheckoutProduct(refId, refType);
        if (!productInfo) {
          throw new NotFoundException('Product was not found');
        }
        stripeCheckoutPayload.line_items[0].price_data = {
          currency: currencyCode || 'usd', // Currency of the tip
          product_data: {
            name: refType // Description of the payment
          },
          unit_amount: productInfo.price * 100 // Custom amount in cents (e.g., 500 = $5)
        };
        const stripeFee = Math.round(productInfo.price * 100 * 0.029 + 30);
        const stripeFeeCommission = Math.round(stripeFee * (1 - commission));

        stripeCheckoutPayload.payment_intent_data.transfer_data = {
          destination: connectAccount.accountId,
          amount: Math.round(productInfo.price * 100 - productInfo.price * 100 * commission) * (refInfo?.quantity || 1) - stripeFeeCommission
        };
        // stripeCheckoutPayload.payment_intent_data.application_fee_amount = Math.round(productInfo.price * 100 - productInfo.price * 100 * commission) * (refInfo?.quantity || 1);
        stripeCheckoutPayload.payment_intent_data.description = `${getPersonName(user)} purchase ${refType} ${productInfo?.name || ''} of creator ${getPersonName(performerDto)} price: ${productInfo.price * (refInfo?.quantity || 1)}$`;
      }
      const session = await stripe.checkout.sessions.create(
        stripeCheckoutPayload
      );
      // eslint-disable-next-line new-cap
      const checkSession = new this.checkoutSessionModel({
        sourceId: user._id,
        targetId: performer._id,
        paymentGateway
      });
      checkSession.sessionId = session.id;
      checkSession.amountSubtotal = session.amount_subtotal;
      checkSession.amountTotal = session.amount_total;
      checkSession.liveMode = session.livemode;
      checkSession.paymentStatus = session.payment_status;
      checkSession.uiMode = session.ui_mode;
      checkSession.metaData = session.metadata;
      checkSession.currency = session.currency;
      checkSession.customer = session.customer.toString();
      checkSession.mode = session.mode;
      checkSession.status = 'active';
      checkSession.mode = session.mode;
      checkSession.url = session.url;
      await checkSession.save();
      return new CheckoutSessionDto(checkSession).toResponse();
    } catch (e) {
      throw new HttpException(e?.raw?.message || e?.response || 'Create identity info error, please try again later', 400);
    }
  }

  public async createTeamCheckoutSession(payload: StripeCheckoutSessionPayload, user: UserDto) {
    try {
      const {
        amount, teamId, refType, refId, refInfo, currencyCode, successUrl
      } = payload;

      const paymentGateway = SettingService.getValueByKey(SETTING_KEYS.PAYMENT_GATEWAY);
      if (!paymentGateway || paymentGateway !== 'stripe') throw new MissingConfigPaymentException();
      const team = await this.teamService.findById(teamId);
      if (!team) throw new NotFoundException('Team was not found');

      // Validate team can receive payments
      const connectAccount = await this.stripeConnectAccountModel.findOne({
        teamId,
        type: 'team_account'
      });
      this.validatePayoutReadiness(connectAccount, team.name || 'This team');
      const customer = await this.retrieveCustomer(user);
      if (!customer) throw new NotFoundException('Customer was not found');

      const stripe = this.getCredentials();
      const commission = team?.commission || 0.2;
      const transaction = await this.sendTeamTips(user._id, teamId, refInfo);

      const stripeCheckoutPayload: any = {
        ui_mode: 'hosted',
        mode: 'payment',
        client_reference_id: user._id,
        payment_method_types: ['card'],
        saved_payment_method_options: { payment_method_save: 'enabled' },
        automatic_tax: { enabled: true },
        customer: customer?.customerId,
        customer_update: { address: 'auto' },
        billing_address_collection: 'required',
        line_items: [
          {
            quantity: refInfo?.quantity || 1
          }
        ],
        payment_intent_data: {
          metadata: {
            payment_flow: 'checkout-session',
            transactionId: transaction._id.toString(),
            refId,
            refInfo: JSON.stringify(refInfo),
            transaction_type: 'team'
          }
        },
        success_url: successUrl,
        metadata: {
          type: refType,
          transactionId: transaction._id.toString()
        }
      };
      // TIP
      if (refType === CHECKOUT_TYPE.TIP) {
        stripeCheckoutPayload.line_items[0].price_data = {
          currency: currencyCode || 'usd', // Currency of the tip
          product_data: {
            name: refType // Description of the payment (e.g., "Tip")
          },
          unit_amount: amount * 100 // Custom amount in cents (e.g., 500 = $5)
        };
        const stripeFee = Math.round(amount * 100 * 0.029 + 30);
        const stripeFeeCommission = Math.round(stripeFee * (1 - commission));

        stripeCheckoutPayload.payment_intent_data.transfer_data = {
          destination: connectAccount.accountId,
          amount: Math.round(amount * 100 - amount * 100 * commission - stripeFeeCommission)
        };
        // stripeCheckoutPayload.payment_intent_data.application_fee_amount = Math.round(amount * 100 - amount * 100 * commission);
        stripeCheckoutPayload.payment_intent_data.description = `${getPersonName(user)} tip for team ${team.name} ${amount}$`;
      }
      const session = await stripe.checkout.sessions.create(
        stripeCheckoutPayload
      );
      // eslint-disable-next-line new-cap
      const checkSession = new this.checkoutSessionModel({
        sourceId: user._id,
        targetId: team._id,
        paymentGateway
      });
      checkSession.sessionId = session.id;
      checkSession.amountSubtotal = session.amount_subtotal;
      checkSession.amountTotal = session.amount_total;
      checkSession.liveMode = session.livemode;
      checkSession.paymentStatus = session.payment_status;
      checkSession.uiMode = session.ui_mode;
      checkSession.metaData = session.metadata;
      checkSession.currency = session.currency;
      checkSession.customer = session.customer.toString();
      checkSession.mode = session.mode;
      checkSession.status = 'active';
      checkSession.mode = session.mode;
      checkSession.url = session.url;
      await checkSession.save();
      return new CheckoutSessionDto(checkSession).toResponse();
    } catch (e) {
      throw new HttpException(e?.raw?.message || e?.response || 'Create identity info error, please try again later', 400);
    }
  }

  public async sendTeamTips(userId: string | Types.ObjectId, teamId: string | Types.ObjectId, payload: SendTipsPayload, transactionId?: string) {
    const {
      price
    } = payload;
    const team = await this.teamService.findById(teamId);
    if (!team) {
      throw new EntityNotFoundException();
    }
    const user = await this.userService.findById(userId);
    if (!user) {
      throw new EntityNotFoundException();
    }
    // if (!performer.verifiedDocument) {
    //   throw new HttpException('This creator hasn\'t verified document with Stripe yet!', 404);
    // }
    const minTipPrice = SettingService.getValueByKey(SETTING_KEYS.MINIMUM_TIP_PRICE) || 1;
    const maxTipPrice = SettingService.getValueByKey(SETTING_KEYS.MAXIMUM_TIP_PRICE) || 1000;
    if (price < minTipPrice) {
      throw new HttpException(`Minimum tip amount is $${minTipPrice}`, 422);
    }
    if (price > maxTipPrice) {
      throw new HttpException(`Maximum tip amount is $${maxTipPrice}`, 422);
    }
    const existTransaction = await this.paymentService.findById(transactionId);
    if (existTransaction) {
      await this.queueEventService.publish(
        TRANSACTION_SUCCESS_CHANNEL,
        {
          channel: TRANSACTION_SUCCESS_CHANNEL,
          eventName: EVENT.CREATED,
          data: new PaymentDto(existTransaction)
        }
      );
      return existTransaction;
    }
    const transaction = await this.paymentService.createTeamPaymentTip(
      new UserDto(user),
      teamId,
      payload,
      PURCHASE_ITEM_STATUS.PENDING
    );
    return transaction;
  }

  public async updateCheckoutTransaction(
    performerId: string | Types.ObjectId,
    sourceId: string | Types.ObjectId,
    productId: string,
    productInfoPayload: any,
    type: string,
    transactionId?: string
  ) {
    let transaction = null;
    switch (type) {
      case CHECKOUT_TYPE.FEED:
        transaction = await this.purchasePostFeed(productId, sourceId, transactionId);
        break;
      case CHECKOUT_TYPE.PRODUCT:
        transaction = await this.purchaseProduct(productId, sourceId, productInfoPayload, transactionId);
        break;
      case CHECKOUT_TYPE.VIDEO:
        transaction = await this.purchaseVideo(productId, sourceId, transactionId);
        break;
      case CHECKOUT_TYPE.TIP:
        transaction = await this.sendTips(sourceId, performerId, productInfoPayload, transactionId);
        break;
      default:
        break;
    }
    return transaction;
  }

  public async purchaseVideo(id: string, userId: string | Types.ObjectId, transactionId?: string) {
    const video = await this.videoService.findById(id);
    if (!video || (video && !video.isSale) || (video && !video.price)) {
      throw new EntityNotFoundException();
    }
    const user = await this.userService.findById(userId);
    if (!user) {
      throw new EntityNotFoundException();
    }
    const existTransaction = await this.paymentService.findById(transactionId);
    if (existTransaction) {
      await this.queueEventService.publish(
        TRANSACTION_SUCCESS_CHANNEL,
        {
          channel: TRANSACTION_SUCCESS_CHANNEL,
          eventName: EVENT.CREATED,
          data: new PaymentDto(existTransaction)
        }
      );
      await this.socketUserService.emitToUsers(
        existTransaction.sourceId,
        'token_transaction_success',
        { item: video }
      );
    }
    const transaction = await this.paymentService.createPaymentTokenVideo(video, new UserDto(user), PURCHASE_ITEM_STATUS.PENDING);
    return transaction;
  }

  public async purchaseProduct(
    id: string,
    userId: string | Types.ObjectId,
    payload: PurchaseProductsPayload,
    transactionId?: string
  ) {
    const product = await this.productService.findById(id);
    if (!product) throw new EntityNotFoundException();
    const user = await this.userService.findById(userId);
    if (!user) {
      throw new EntityNotFoundException();
    }
    const existTransaction = await this.paymentService.findById(transactionId);
    if (existTransaction) {
      await this.queueEventService.publish(
        TRANSACTION_SUCCESS_CHANNEL,
        {
          channel: TRANSACTION_SUCCESS_CHANNEL,
          eventName: EVENT.CREATED,
          data: {
            ...new PaymentDto(existTransaction),
            ...{ shippingInfo: payload }

          }
        }
      );
      return existTransaction;
    }
    const quantity = payload.quantity || 1;
    const totalPrice = quantity * product.price;
    if (product.type === PRODUCT_TYPE.PHYSICAL && quantity > product.stock) {
      throw new OverProductStockException();
    }

    const storeProducts = [
      {
        quantity,
        price: totalPrice,
        name: product.name,
        description: `purchase product ${product.name} x${quantity}`,
        productId: product._id,
        productType: product.type,
        performerId: product.performerId
      }
    ];
    const transaction = await this.paymentService.createPaymentTokenProduct(
      storeProducts,
      totalPrice,
      new UserDto(user),
      PURCHASE_ITEM_STATUS.PENDING
    );
    return transaction;
  }

  public async sendTips(userId: string | Types.ObjectId, performerId: string | Types.ObjectId, payload: SendTipsPayload, transactionId?: string) {
    const {
      price, conversationId, streamType
    } = payload;
    const performer = await this.performerService.findById(performerId);
    if (!performer) {
      throw new EntityNotFoundException();
    }
    const user = await this.userService.findById(userId);
    if (!user) {
      throw new EntityNotFoundException();
    }
    if (!performer.verifiedDocument) {
      throw new HttpException('This creator hasn\'t verified document with Stripe yet!', 404);
    }
    const minTipPrice = SettingService.getValueByKey(SETTING_KEYS.MINIMUM_TIP_PRICE) || 1;
    const maxTipPrice = SettingService.getValueByKey(SETTING_KEYS.MAXIMUM_TIP_PRICE) || 1000;
    if (price < minTipPrice) {
      throw new HttpException(`Minimum tip amount is $${minTipPrice}`, 422);
    }
    if (price > maxTipPrice) {
      throw new HttpException(`Maximum tip amount is $${maxTipPrice}`, 422);
    }
    const existTransaction = await this.paymentService.findById(transactionId);
    if (existTransaction) {
      await this.queueEventService.publish(
        TRANSACTION_SUCCESS_CHANNEL,
        {
          channel: TRANSACTION_SUCCESS_CHANNEL,
          eventName: EVENT.CREATED,
          data: new PaymentDto(existTransaction)
        }
      );
      if (conversationId && streamType) {
        // send notification to room chat
        await this.messageService.createStreamMessageFromConversation(
          conversationId,
          {
            type: MESSAGE_TYPE.TIP,
            text: `${user?.name || user?.username} tipped $${price.toFixed(2)}`,
            fileIds: []
          },
          {
            source: existTransaction.source,
            sourceId: existTransaction.sourceId
          },
          new UserDto(user)
        );
      }
      return existTransaction;
    }
    const transaction = await this.paymentService.createPaymentGift(
      new UserDto(user),
      performerId,
      payload,
      PURCHASE_ITEM_STATUS.PENDING
    );
    return transaction;
  }

  public async purchasePostFeed(id: string | Types.ObjectId, userId: string | Types.ObjectId, transactionId?: string) {
    const feed = await this.feedService.findById(id);
    if (!feed || (feed && !feed.price)) {
      throw new EntityNotFoundException();
    }
    const user = await this.userService.findById(userId);
    if (!user) {
      throw new EntityNotFoundException();
    }
    const existTransaction = await this.paymentService.findById(transactionId);
    if (existTransaction) {
      await this.queueEventService.publish(
        TRANSACTION_SUCCESS_CHANNEL,
        {
          channel: TRANSACTION_SUCCESS_CHANNEL,
          eventName: EVENT.CREATED,
          data: new PaymentDto(existTransaction)
        }
      );
      await this.socketUserService.emitToUsers(
        existTransaction.sourceId,
        'token_transaction_success',
        { item: new FeedDto(feed) }
      );
      return existTransaction;
    }
    const transaction = await this.paymentService.createPaymentTokenFeed(
      new FeedDto(feed),
      new UserDto(user),
      PURCHASE_ITEM_STATUS.PENDING
    );
    return transaction;
  }

  async getBalanceTransaction(chargeId, maxRetries = 5, delayMs = 5000) {
    const stripe = this.getCredentials();
    const retrieveCharge = async (attempt: number): Promise<any> => {
      if (attempt >= maxRetries) {
        return null;
      }
      const charge = await stripe.charges.retrieve(chargeId);
      if (charge?.balance_transaction) {
        return charge.balance_transaction;
      }
      await new Promise((resolve) => {
        setTimeout(resolve, delayMs);
      });
      return retrieveCharge(attempt + 1);
    };
    return retrieveCharge(0);
  }

  async getChargePaymentIntent(paymentIntentId) {
    const stripe = this.getCredentials();
    // List the charges associated with this PaymentIntent
    const charges = await stripe.charges.list({
      payment_intent: paymentIntentId
    });
    if (!charges.data.length) {
      throw new Error('No charges found for this PaymentIntent.');
    }
    return charges.data[0];
  }

  public async handleFeeSplit(paymentIntentId, transactionId, amount) {
    // Retrieve the Payment Intent to get the charge ID
    const stripe = this.getCredentials();
    const paymentIntent = await stripe.paymentIntents.retrieve(paymentIntentId);
    if (!paymentIntent) {
      throw new Error('Payment Intent not found');
    }
    let stripeFee = Math.round(amount * 0.029 + 30);
    let charge = await this.getChargePaymentIntent(paymentIntent.id) as any; // Assuming a single charge for this PaymentIntent
    const performer = await this.performerService.findByStripeId(charge.destination);
    const commission = performer?.commissionPercentage || SettingService.getValueByKey(SETTING_KEYS.PERFORMER_COMMISSION);

    // Retrieve balance transaction with retries
    const balanceTransactionId = await this.getBalanceTransaction(charge.id);
    // Retrieve the balance transaction to get the exact Stripe fee
    if (balanceTransactionId) {
      const balanceTransaction = await stripe.balanceTransactions.retrieve(
        balanceTransactionId
      );
      if (balanceTransaction) {
        stripeFee = balanceTransaction.fee; // Fee in cents
      }
    }

    const halfStripeFee = Math.round(stripeFee * (1 - commission));
    if (!charge.transfer) {
      charge = await this.getChargePaymentIntent(paymentIntent.id);
    }
    // Transfer half of the fee amount from the connected account back to the platform
    await stripe.transfers.createReversal(
      charge.transfer.toString(), // the transfer ID associated with the original charge
      { amount: halfStripeFee }
    );
    this.paymentService.updateOne({ _id: transactionId }, { totalPrice: amount / 100 });
    this.earningService.updateOne({ transactionId }, { $inc: { netPrice: -(halfStripeFee / 100) } });
    return `Stripe fee split successfully: Platform and Connected Account each cover ${halfStripeFee / 100}`;
  }

  async hasRestrictedStripeAccount(stripeAccountIds: string[] | Types.ObjectId[]) {
    const hasRestrictedStripeAccount = await this.stripeConnectAccountModel.exists(
      {
        status: 'restricted',
        accountId: { $in: stripeAccountIds }
      }
    );
    return hasRestrictedStripeAccount;
  }
}
