/* eslint-disable camelcase */
/* eslint-disable no-nested-ternary */
import {
  ForbiddenException,
  HttpException,
  Inject,
  Injectable,
  NotFoundException,
  forwardRef
} from '@nestjs/common';
import { Model, ObjectId, Types } from 'mongoose';
import {
  EntityNotFoundException,
  QueueEventService
} from 'src/kernel';
import { EVENT } from 'src/kernel/constants';
import { CouponDto } from 'src/modules/coupon/dtos';
import axios from 'axios';
import { CouponService } from 'src/modules/coupon/services';
import { MailerService } from 'src/modules/mailer';
import { OrderModel } from 'src/modules/order/models';
import { OrderService, ShippingAddressService } from 'src/modules/order/services';
import { PerformerDto } from 'src/modules/performer/dtos';
import { PerformerService } from 'src/modules/performer/services';
import { SettingService } from 'src/modules/settings';
import { SETTING_KEYS } from 'src/modules/settings/constants';
import { SocketUserService } from 'src/modules/socket/services/socket-user.service';
import { SUBSCRIPTION_STATUS, SUBSCRIPTION_TYPE } from 'src/modules/subscription/constants';
import { SubscriptionModel } from 'src/modules/subscription/models/subscription.model';
import { SubscriptionService } from 'src/modules/subscription/services/subscription.service';
import { UserDto } from 'src/modules/user/dtos';
import { UserService } from 'src/modules/user/services';
import { getPersonName, toObjectId } from 'src/kernel/helpers/string.helper';
import { SOURCE_TYPE } from 'src/modules/payout-request/constants';
import { FeedDto } from 'src/modules/feed/dtos';
import { ProductDto, VideoDto } from 'src/modules/performer-assets/dtos';
import { CHECKOUT_TYPE } from 'src/modules/performer-assets/constants';
import { FeedService } from 'src/modules/feed/services';
import { ProductService, VideoService } from 'src/modules/performer-assets/services';
import {
  PURCHASE_ITEM_TARGET_SOURCE, PURCHASE_ITEM_TARTGET_TYPE, PURCHASE_ITEM_TYPE, PURCHASE_ITEM_STATUS,
  PurchaseItemType
} from 'src/modules/token-transaction/constants';
import { SendTipsPayload } from 'src/modules/token-transaction/payloads';
import { TeamService } from 'src/modules/team/services';
import { TeamDto } from 'src/modules/team/dtos';
import {
  PAYMENT_STATUS,
  PAYMENT_TARGET_TYPE,
  PAYMENT_TYPE,
  TRANSACTION_SUCCESS_CHANNEL
} from '../constants';
import { PaymentDto } from '../dtos';
import {
  MissingConfigPaymentException
} from '../exceptions';
import { PaymentTransactionModel } from '../models';
import {
  PurchaseTokenPayload, SubscribePerformerPayload,
  SubscribeTeamPayload
} from '../payloads';
import { PAYMENT_TRANSACTION_MODEL_PROVIDER } from '../providers';
import { CCBillService } from './ccbill.service';
import { StripeService } from './stripe.service';

@Injectable()
export class PaymentService {
  constructor(
    @Inject(forwardRef(() => SubscriptionService))
    private readonly subscriptionService: SubscriptionService,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @Inject(forwardRef(() => CouponService))
    private readonly couponService: CouponService,
    @Inject(forwardRef(() => FeedService))
    private readonly feedService: FeedService,
    @Inject(forwardRef(() => ProductService))
    private readonly productService: ProductService,
    @Inject(forwardRef(() => VideoService))
    private readonly videoService: VideoService,
    @Inject(forwardRef(() => TeamService))
    private readonly teamService: TeamService,
    @Inject(PAYMENT_TRANSACTION_MODEL_PROVIDER)
    private readonly TransactionModel: Model<PaymentTransactionModel>,
    private readonly ccbillService: CCBillService,
    private readonly stripeService: StripeService,
    private readonly orderService: OrderService,
    private readonly shippingAddressService: ShippingAddressService,
    private readonly queueEventService: QueueEventService,
    private readonly settingService: SettingService,
    private readonly socketUserService: SocketUserService,
    private readonly mailerService: MailerService

  ) { }

  public async findById(id: string | Types.ObjectId) {
    const data = await this.TransactionModel.findById(id);
    return data;
  }

  public async findOne(query: any): Promise<any> {
    const data = await this.TransactionModel.findOne(query);
    return data;
  }

  public async updateOne(query: any, params: any, options = {}): Promise<any> {
    return this.TransactionModel.updateOne(query, params, options);
  }

  private async getCCbillPaymentGatewaySettings() {
    const flexformId = SettingService.getValueByKey(SETTING_KEYS.CCBILL_FLEXFORM_ID);
    const singleSubAccountNumber = SettingService.getValueByKey(SETTING_KEYS.CCBILL_SINGLE_SUB_ACCOUNT_NUMBER);
    const recurringSubAccountNumber = SettingService.getValueByKey(SETTING_KEYS.CCBILL_RECURRING_SUB_ACCOUNT_NUMBER);
    const salt = SettingService.getValueByKey(SETTING_KEYS.CCBILL_SALT);
    if (!flexformId || !singleSubAccountNumber || !recurringSubAccountNumber || !salt) {
      throw new MissingConfigPaymentException();
    }
    return {
      flexformId,
      singleSubAccountNumber,
      recurringSubAccountNumber,
      salt
    };
  }

  private async createTeamSubscriptionPaymentTransaction(
    team: TeamDto,
    stripeAccount,
    subscriptionType: string,
    user: UserDto,
    paymentGateway: string
  ) {
    const price = () => {
      switch (subscriptionType) {
        case PAYMENT_TYPE.FREE_SUBSCRIPTION: return 0;
        case PAYMENT_TYPE.MONTHLY_SUBSCRIPTION_TEAM: return team.monthlySubscriptionPrice;
        case PAYMENT_TYPE.YEARLY_SUBSCRIPTION_TEAM: return team.yearlySubscriptionPrice;
        default: return team.monthlySubscriptionPrice;
      }
    };
    const totalPrice = price();
    return this.TransactionModel.create({
      paymentGateway,
      source: user.isPerformer ? 'performer' : 'user',
      sourceId: user._id,
      target: PAYMENT_TARGET_TYPE.TEAM,
      targetId: team._id,
      teamId: team._id,
      performerId: stripeAccount?.sourceId,
      type: subscriptionType,
      originalPrice: price(),
      totalPrice,
      products: [
        {
          price: totalPrice,
          quantity: 1,
          name: `${subscriptionType} ${team?.name}`,
          description: `${subscriptionType} ${team?.name}`,
          productId: team._id,
          teamId: team._id,
          productType: PAYMENT_TARGET_TYPE.TEAM
        }
      ],
      status: paymentGateway === 'stripe' ? PAYMENT_STATUS.PENDING : PAYMENT_STATUS.CREATED,
      paymentResponseInfo: null,
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }

  public async createSubscriptionPaymentTransaction(performer: PerformerDto, subscriptionType: string, user: UserDto, paymentGateway = 'stripe', couponInfo = null) {
    const price = () => {
      switch (subscriptionType) {
        case PAYMENT_TYPE.FREE_SUBSCRIPTION: return 0;
        case PAYMENT_TYPE.MONTHLY_SUBSCRIPTION: return performer.monthlyPrice;
        case PAYMENT_TYPE.YEARLY_SUBSCRIPTION: return performer.yearlyPrice;
        case PAYMENT_TYPE.MONTHLY_SUPER_SUBSCRIPTION: return performer.monthlySuperPrice;
        default: return performer.monthlyPrice;
      }
    };
    const totalPrice = couponInfo ? price() - parseFloat((price() * couponInfo.value).toFixed(2)) : price();
    return this.TransactionModel.create({
      paymentGateway,
      source: user.isPerformer ? 'performer' : 'user',
      sourceId: user._id,
      target: PAYMENT_TARGET_TYPE.PERFORMER,
      targetId: performer._id,
      performerId: performer._id,
      type: subscriptionType,
      originalPrice: price(),
      totalPrice,
      products: [
        {
          price: totalPrice,
          quantity: 1,
          name: `${subscriptionType} ${performer?.name || performer?.username}`,
          description: `${subscriptionType} ${performer?.name || performer?.username} ${subscriptionType === PAYMENT_TYPE.FREE_SUBSCRIPTION ? `in ${performer?.durationFreeSubscriptionDays} days` : ''}`,
          productId: performer._id,
          productType: PAYMENT_TARGET_TYPE.PERFORMER,
          performerId: performer._id
        }
      ],
      couponInfo,
      status: paymentGateway === 'stripe' ? PAYMENT_STATUS.PENDING : PAYMENT_STATUS.CREATED,
      paymentResponseInfo: null,
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  public async subscribePerformer(payload: SubscribePerformerPayload, user: UserDto, order: OrderModel) {
    const {
      type, performerId, cardId, successUrl
    } = payload;
    const paymentGateway = SettingService.getValueByKey(SETTING_KEYS.PAYMENT_GATEWAY) || 'stripe';
    const performer = await this.performerService.findById(performerId);
    if (!performer) throw new EntityNotFoundException();
    if (type === SUBSCRIPTION_TYPE.FREE) {
      const subscription = await this.subscriptionService.findOneSubscription({
        userId: user._id,
        performerId
      });
      if (subscription && subscription.usedFreeSubscription) {
        throw new HttpException('You\'ve subscribed for free already!', 422);
      }
    }
    // eslint-disable-next-line no-nested-ternary
    const subscriptionType = this.subscriptionService.getPaymentType(type);
    const transaction = await this.createSubscriptionPaymentTransaction(performer, subscriptionType, user, paymentGateway);
    if (paymentGateway === 'ccbill') {
      if (transaction.type === PAYMENT_TYPE.FREE_SUBSCRIPTION) {
        transaction.status = PAYMENT_STATUS.SUCCESS;
        await transaction.save();
        await this.queueEventService.publish(
          TRANSACTION_SUCCESS_CHANNEL,
          {
            channel: TRANSACTION_SUCCESS_CHANNEL,
            eventName: EVENT.CREATED,
            data: new PaymentDto(transaction)
          }
        );
        await this.socketUserService.emitToUsers(
          transaction.sourceId,
          'payment_status_callback',
          { redirectUrl: `/payment/success?transactionId=${transaction._id.toString().slice(16, 24)}&performerId=${transaction.performerId}` }
        );
        return new PaymentDto(transaction).toResponse();
      }
      const { flexformId, recurringSubAccountNumber, salt } = await this.getCCbillPaymentGatewaySettings();
      return this.ccbillService.subscription({
        transactionId: transaction._id,
        price: transaction.totalPrice,
        flexformId,
        salt,
        recurringSubAccountNumber,
        subscriptionType
      });
    }
    if (paymentGateway === 'stripe') {
      if (!cardId) {
        throw new HttpException('Please add a payment card', 422);
      }
      const plan = await this.stripeService.createSubscriptionPlan(transaction, performer, user, cardId, successUrl);
      if (plan) {
        transaction.status = transaction.type === PAYMENT_TYPE.FREE_SUBSCRIPTION ? PAYMENT_STATUS.SUCCESS : PAYMENT_STATUS.CREATED;
        transaction.paymentResponseInfo = plan;
        transaction.invoiceId = plan.latest_invoice as any;
        await this.subscriptionService.updateSubscriptionId(new PaymentDto(transaction), plan.id);
      }
      if (transaction.type === PAYMENT_TYPE.FREE_SUBSCRIPTION) {
        transaction.status = PAYMENT_STATUS.SUCCESS;
        await this.queueEventService.publish(
          TRANSACTION_SUCCESS_CHANNEL,
          {
            channel: TRANSACTION_SUCCESS_CHANNEL,
            eventName: EVENT.CREATED,
            data: new PaymentDto(transaction)
          }
        );
        await this.socketUserService.emitToUsers(
          transaction.sourceId,
          'payment_status_callback',
          { redirectUrl: `/payment/success?transactionId=${transaction._id.toString().slice(16, 24)}&performerId=${transaction.performerId}` }
        );
      }
      await transaction.save();
      return new PaymentDto(transaction).toResponse();
    }

    throw new MissingConfigPaymentException();
  }

  public async subscribeTeam(
    payload: SubscribeTeamPayload,
    user: UserDto
  ) {
    const {
      type, teamId, cardId, successUrl
    } = payload;

    const paymentGateway = SettingService.getValueByKey(SETTING_KEYS.PAYMENT_GATEWAY) || 'stripe';

    // Fetch the team information
    const team = await this.teamService.findById(teamId);
    if (!team) throw new EntityNotFoundException('Team not found!');
    const teamDto = new TeamDto(team);

    const stripeAccount = await this.stripeService.getConnectAccount(null, 'team_account', team._id);

    if (!stripeAccount) {
      throw new EntityNotFoundException('Stripe account not found!');
    }

    // Check if the subscription type is free
    if (type === SUBSCRIPTION_TYPE.FREE) {
      const subscription = await this.subscriptionService.findOneSubscription({
        userId: user._id,
        teamId
      });
      if (subscription && subscription.usedFreeSubscription) {
        throw new HttpException('You have already subscribed to this team for free!', 422);
      }
    }

    // Determine subscription type (free, monthly, yearly)
    const subscriptionType = this.subscriptionService.getPaymentType(type);

    // Create a subscription transaction
    const transaction = await this.createTeamSubscriptionPaymentTransaction(
      teamDto,
      stripeAccount,
      subscriptionType,
      user,
      paymentGateway
    );

    if (paymentGateway === 'stripe') {
      // Ensure a valid payment card is provided
      if (!cardId) {
        throw new HttpException('Please add a payment card', 422);
      }
      // Create a subscription plan for the team
      const plan = await this.stripeService.createTeamSubscriptionPlan(
        transaction,
        team._id,
        user,
        cardId,
        successUrl
      );

      if (plan) {
        // Update the transaction status and save response data
        transaction.status = transaction.type === PAYMENT_TYPE.FREE_SUBSCRIPTION
          ? PAYMENT_STATUS.SUCCESS
          : PAYMENT_STATUS.CREATED;
        transaction.paymentResponseInfo = plan;
        transaction.invoiceId = plan.latest_invoice as any;

        // Update subscription with Stripe subscription ID
        await this.subscriptionService.updateTeamSubscriptionId(
          new PaymentDto(transaction),
          plan.id,
          team._id
        );
      }

      // Handle free subscriptions: set status to SUCCESS and trigger related events
      if (transaction.type === PAYMENT_TYPE.FREE_SUBSCRIPTION) {
        transaction.status = PAYMENT_STATUS.SUCCESS;

        // Publish subscription success event to a queue
        await this.queueEventService.publish(
          TRANSACTION_SUCCESS_CHANNEL,
          {
            channel: TRANSACTION_SUCCESS_CHANNEL,
            eventName: EVENT.CREATED,
            data: new PaymentDto(transaction)
          }
        );
        // Emit socket event to notify user
        await this.socketUserService.emitToUsers(
          transaction.sourceId,
          'payment_status_callback',
          {
            redirectUrl: `/payment/success?transactionId=${transaction._id.toString().slice(16, 24)}&teamId=${transaction.teamId}`
          }
        );
      }
      // Save the transaction and return the response
      await transaction.save();
      return new PaymentDto(transaction).toResponse();
    }

    throw new MissingConfigPaymentException();
  }

  public async createTokenPaymentTransaction(
    products: any[],
    paymentGateway: string,
    totalPrice: number,
    user: UserDto,
    couponInfo?: CouponDto
  ) {
    const paymentTransaction = new this.TransactionModel();
    paymentTransaction.originalPrice = totalPrice;
    paymentTransaction.paymentGateway = paymentGateway || 'stripe';
    paymentTransaction.source = 'user';
    paymentTransaction.sourceId = user._id;
    paymentTransaction.target = PAYMENT_TARGET_TYPE.TOKEN_PACKAGE;
    paymentTransaction.targetId = products[0].productId;
    paymentTransaction.performerId = null;
    paymentTransaction.type = PAYMENT_TYPE.TOKEN_PACKAGE;
    paymentTransaction.totalPrice = couponInfo ? totalPrice - parseFloat((totalPrice * couponInfo.value).toFixed(2)) : totalPrice;
    paymentTransaction.products = products;
    paymentTransaction.paymentResponseInfo = null;
    paymentTransaction.status = PAYMENT_STATUS.CREATED;
    paymentTransaction.couponInfo = couponInfo;
    paymentTransaction.createdAt = new Date();
    paymentTransaction.updatedAt = new Date();
    await paymentTransaction.save();
    return paymentTransaction;
  }

  public async buyTokens(payload: PurchaseTokenPayload, user: UserDto) {
    const {
      couponCode, amount, cardId
    } = payload;
    const paymentGateway = SettingService.getValueByKey(SETTING_KEYS.PAYMENT_GATEWAY) || 'stripe';
    const totalPrice = amount;
    const minWalletPrice = SettingService.getValueByKey(SETTING_KEYS.MINIMUM_WALLET_PRICE) || 10;
    const maxWalletPrice = SettingService.getValueByKey(SETTING_KEYS.MAXIMUM_WALLET_PRICE) || 1000;
    if (totalPrice < minWalletPrice) {
      throw new HttpException(`Minimum top up amount is $${minWalletPrice}`, 422);
    }
    if (totalPrice > maxWalletPrice) {
      throw new HttpException(`Maximum top up amount is $${maxWalletPrice}`, 422);
    }
    const products = [{
      price: totalPrice,
      quantity: 1,
      name: 'Wallet',
      description: `Top up Wallet $${amount}`,
      productId: null,
      productType: PAYMENT_TARGET_TYPE.TOKEN_PACKAGE,
      performerId: null,
      tokens: amount
    }];

    let coupon = null;
    if (couponCode) {
      coupon = await this.couponService.applyCoupon(couponCode, user._id);
    }

    const transaction = await this.createTokenPaymentTransaction(
      products,
      paymentGateway,
      totalPrice,
      user,
      coupon
    );

    if (paymentGateway === 'ccbill') {
      const { flexformId, singleSubAccountNumber, salt } = await this.getCCbillPaymentGatewaySettings();
      return this.ccbillService.singlePurchase({
        salt,
        flexformId,
        singleSubAccountNumber,
        price: coupon ? totalPrice - (totalPrice * coupon.value) : totalPrice,
        transactionId: transaction._id
      });
    }
    if (paymentGateway === 'stripe') {
      if (!cardId) {
        throw new HttpException('Please add a payment card', 422);
      }
      const data = await this.stripeService.createSingleCharge({
        transaction,
        item: {
          name: `Wallet - Top up $${amount}`
        },
        user,
        cardId
      });
      transaction.invoiceId = data.id || (data.invoice && data.invoice.toString());
      transaction.stripeClientSecret = data.client_secret;
      await transaction.save();
      return new PaymentDto(transaction).toResponse();
    }
    throw new MissingConfigPaymentException();
  }

  public async ccbillCancelSubscription(id: any, user: UserDto) {
    const subscription = await this.subscriptionService.findById(id);
    if (!subscription) {
      throw new EntityNotFoundException();
    }
    if (!user.roles.some((r: string) => r === 'admin' || r === 'sub-admin') && `${subscription.userId}` !== `${user._id}`) {
      throw new ForbiddenException();
    }
    if (!subscription.subscriptionId) {
      subscription.status = SUBSCRIPTION_STATUS.DEACTIVATED;
      await subscription.save();
      await Promise.all([
        this.performerService.updateSubscriptionStat(subscription.performerId, -1),
        this.userService.updateStats(subscription.userId, { 'stats.totalSubscriptions': -1 })
      ]);
      await this.cancelSubscriptionMailer(subscription);
      return { success: true };
    }
    const { subscriptionId } = subscription;
    const [ccbillClientAccNo, ccbillDatalinkUsername, ccbillDatalinkPassword] = await Promise.all([
      this.settingService.getKeyValue(SETTING_KEYS.CCBILL_CLIENT_ACCOUNT_NUMBER),
      this.settingService.getKeyValue(SETTING_KEYS.CCBILL_DATALINK_USERNAME),
      this.settingService.getKeyValue(SETTING_KEYS.CCBILL_DATALINK_PASSWORD)
    ]);
    if (!ccbillClientAccNo || !ccbillDatalinkUsername || !ccbillDatalinkPassword) {
      throw new MissingConfigPaymentException();
    }
    const ccbillCancelUrl = 'https://datalink.ccbill.com/utils/subscriptionManagement.cgi';
    const resp = await axios.get(`${ccbillCancelUrl}?subscriptionId=${subscriptionId}&username=${ccbillDatalinkUsername}&password=${ccbillDatalinkPassword}&action=cancelSubscription&clientAccnum=${ccbillClientAccNo}`);
    // TODO tracking data response
    if (resp?.data && resp?.data.includes('"results"\n"1"\n')) {
      subscription.status = SUBSCRIPTION_STATUS.DEACTIVATED;
      subscription.updatedAt = new Date();
      await subscription.save();
      await Promise.all([
        this.performerService.updateSubscriptionStat(subscription.performerId, -1),
        this.userService.updateStats(subscription.userId, { 'stats.totalSubscriptions': -1 })
      ]);
      return { success: true };
    }
    if (resp?.data && resp?.data.includes('"results"\n"0"\n')) {
      throw new HttpException('The requested action failed.', 400);
    }
    if (resp?.data && resp?.data.includes('"results"\n"-1"\n')) {
      throw new HttpException('The arguments provided to authenticate the merchant were invalid or missing.', 400);
    }
    if (resp?.data && resp?.data.includes('"results"\n"-2"\n')) {
      throw new HttpException('The subscription id provided was invalid or the subscription type is not supported by the requested action.', 400);
    }
    if (resp?.data && resp?.data.includes('"results"\n"-3"\n')) {
      throw new HttpException('No record was found for the given subscription.', 400);
    }
    if (resp?.data && resp?.data.includes('"results"\n"-4"\n')) {
      throw new HttpException('The given subscription was not for the account the merchant was authenticated on.', 400);
    }
    if (resp?.data && resp?.data.includes('"results"\n"-5"\n')) {
      throw new HttpException('The arguments provided for the requested action were invalid or missing.', 400);
    }
    if (resp?.data && resp?.data.includes('"results"\n"-6"\n')) {
      throw new HttpException('The requested action was invalid', 400);
    }
    if (resp?.data && resp?.data.includes('"results"\n"-7"\n')) {
      throw new HttpException('There was an internal error or a database error and the requested action could not complete.', 400);
    }
    if (resp?.data && resp?.data.includes('"results"\n"-8"\n')) {
      throw new HttpException('The IP Address the merchant was attempting to authenticate on was not in the valid range.', 400);
    }
    if (resp?.data && resp?.data.includes('"results"\n"-9"\n')) {
      throw new HttpException('The merchant’s account has been deactivated for use on the Datalink system or the merchant is not permitted to perform the requested action', 400);
    }
    if (resp?.data && resp?.data.includes('"results"\n"-10"\n')) {
      throw new HttpException('The merchant has not been set up to use the Datalink system.', 400);
    }
    if (resp?.data && resp?.data.includes('"results"\n"-11"\n')) {
      throw new HttpException('Subscription is not eligible for a discount, recurring price less than $5.00.', 400);
    }
    if (resp?.data && resp?.data.includes('"results"\n"-12"\n')) {
      throw new HttpException('The merchant has unsuccessfully logged into the system 3 or more times in the last hour. The merchant should wait an hour before attempting to login again and is advised to review the login information.', 400);
    }
    if (resp?.data && resp?.data.includes('"results"\n"-15"\n')) {
      throw new HttpException('Merchant over refund threshold', 400);
    }
    if (resp?.data && resp?.data.includes('"results"\n"-16"\n')) {
      throw new HttpException('Merchant over void threshold', 400);
    }
    if (resp?.data && resp?.data.includes('"results"\n"-23"\n')) {
      throw new HttpException('Transaction limit reached', 400);
    }
    if (resp?.data && resp?.data.includes('"results"\n"-24"\n')) {
      throw new HttpException('Purchase limit reached', 400);
    }

    await this.cancelSubscriptionMailer(subscription);
    throw new HttpException('Cancel subscription has been fail, please try again later', 400);
  }

  public async stripeCancelSubscription(id: any, user: UserDto) {
    const subscription = await this.subscriptionService.findById(id);
    if (!subscription) {
      throw new EntityNotFoundException();
    }
    if (!user.roles.some((r: string) => r === 'admin' || r === 'sub-admin') && `${subscription.userId}` !== `${user._id}`) {
      throw new ForbiddenException();
    }
    if (!subscription.subscriptionId) {
      subscription.status = SUBSCRIPTION_STATUS.DEACTIVATED;
      await subscription.save();
      await Promise.all([
        this.performerService.updateSubscriptionStat(subscription.performerId, -1),
        this.userService.updateStats(subscription.userId, { 'stats.totalSubscriptions': -1 })
      ]);
      await this.cancelSubscriptionMailer(subscription);
      return { success: true };
    }
    await this.stripeService.deleteSubscriptionPlan(subscription);
    subscription.status = SUBSCRIPTION_STATUS.DEACTIVATED;
    subscription.updatedAt = new Date();
    await subscription.save();
    await Promise.all([
      this.performerService.updateSubscriptionStat(subscription.performerId, -1),
      this.userService.updateStats(subscription.userId, { 'stats.totalSubscriptions': -1 })
    ]);
    await this.cancelSubscriptionMailer(subscription);
    return { success: true };
  }

  public async systemCancelSubscription(id: any, user: UserDto) {
    const subscription = await this.subscriptionService.findById(id);
    if (!subscription) {
      throw new EntityNotFoundException();
    }
    if (!user.roles.some((r: string) => r === 'admin' || r === 'sub-admin') && `${subscription.userId}` !== `${user._id}`) {
      throw new ForbiddenException();
    }
    subscription.status = SUBSCRIPTION_STATUS.DEACTIVATED;
    subscription.updatedAt = new Date();
    await subscription.save();
    await Promise.all([
      this.performerService.updateSubscriptionStat(subscription.performerId, -1),
      this.userService.updateStats(subscription.userId, { 'stats.totalSubscriptions': -1 })
    ]);
    return { success: true };
  }

  private async cancelSubscriptionMailer(subscription: SubscriptionModel) {
    if (subscription.status !== SUBSCRIPTION_STATUS.DEACTIVATED) return;
    const [user, performer, adminEmail] = await Promise.all([
      this.userService.findById(subscription.userId),
      this.performerService.findById(subscription.performerId),
      SettingService.getValueByKey(SETTING_KEYS.ADMIN_EMAIL)
    ]);

    adminEmail && await this.mailerService.send({
      subject: 'Subscription Canceled',
      to: adminEmail,
      data: {
        userName: user?.name || user?.username,
        subscriptionId: subscription.subscriptionId || subscription._id
      },
      template: 'admin-cancel-subscription'
    });
    performer?.email && await this.mailerService.send({
      subject: 'Subscription Canceled',
      to: performer?.email,
      data: {
        userName: user?.name || user?.username,
        subscriptionId: subscription.subscriptionId || subscription._id
      },
      template: 'performer-cancel-subscription'
    });
  }

  public async stripeSuccessWebhook(req: any) {
    // if (!this.stripeService.isValidWebhookRequest(req)) return;

    const { type, data } = req.body;
    if (type !== 'invoice.payment_succeeded') return;
    const product = await this.stripeService.searchProduct(data.object.lines.data[0].plan.product);
    if (!product) return;
    const {
      performerId, userId, firstTransactionId, type: paymentType
    } = product.metadata;

    const { billing_reason, subscription } = data.object;

    if (!subscription) return;

    //  for a subscription renewal
    if (billing_reason === 'subscription_cycle') {
      const order = await this.orderService.createForPerformerSubscriptionRenewal({
        userId,
        performerId,
        price: data.object.lines.data[0].plan.amount / 100,
        type: paymentType
      });

      const newTransaction = await this.TransactionModel.create({
        paymentGateway: 'verotel',
        orderId: order._id,
        source: 'user',
        sourceId: order.unitPrice,
        type: order.type,
        totalPrice: order.totalPrice,
        status: PAYMENT_STATUS.SUCCESS,
        paymentResponseInfo: req.body,
        products: []
      });

      await this.queueEventService.publish(
        TRANSACTION_SUCCESS_CHANNEL,
        {
          channel: TRANSACTION_SUCCESS_CHANNEL,
          eventName: EVENT.CREATED,
          data: newTransaction
        }
      );
      return;
    }

    //  for a brand new subscription
    const transaction = await this.TransactionModel.findById(firstTransactionId);

    if (!transaction || transaction.status !== PAYMENT_STATUS.PENDING) {
      return;
    }
    transaction.status = PAYMENT_STATUS.SUCCESS;
    transaction.paymentResponseInfo = req.body;
    transaction.updatedAt = new Date();
    await transaction.save();
    await this.queueEventService.publish(
      TRANSACTION_SUCCESS_CHANNEL,
      {
        channel: TRANSACTION_SUCCESS_CHANNEL,
        eventName: EVENT.CREATED,
        data: transaction
      }
    );
  }

  public async confirmStripePayment(transactionId, clientId) {
    const transaction = await this.TransactionModel.findOne({
      $or: [{
        _id: transactionId
      }, {
        paymentToken: clientId
      }]
    });
    if (!transaction || transaction.status !== PAYMENT_STATUS.PENDING) {
      return { ok: false };
    }
    const info = await this.stripeService.retrievePaymentIntent(clientId);
    if (info.status === 'succeeded') {
      transaction.status = PAYMENT_STATUS.SUCCESS;
      transaction.paymentResponseInfo = info;
      await transaction.save();
      await this.queueEventService.publish(
        TRANSACTION_SUCCESS_CHANNEL,
        {
          channel: TRANSACTION_SUCCESS_CHANNEL,
          eventName: EVENT.CREATED,
          data: transaction
        }
      );
      return { ok: true };
    }
    return { ok: false };
  }

  public async createCheckoutTransaction(
    performer: PerformerDto,
    user: UserDto,
    paymentGateway: string,
    paymentCardId: ObjectId,
    totalPrice: number,
    type: string
  ) {
    if (type === 'tip') {
      return this.TransactionModel.create({
        paymentGateway,
        source: user?.isPerformer ? SOURCE_TYPE.PERFORMER : SOURCE_TYPE.USER,
        sourceId: user._id,
        target: PAYMENT_TARGET_TYPE.PERFORMER,
        targetId: performer._id,
        performerId: performer._id,
        type: PAYMENT_TYPE.TIP,
        originalPrice: totalPrice,
        totalPrice,
        products: [
          {
            price: totalPrice,
            quantity: 1,
            name: `${PAYMENT_TYPE.TIP} ${getPersonName(performer)}`,
            description: `${PAYMENT_TYPE.TIP} ${getPersonName(performer)}`,
            productId: performer._id,
            productType: PAYMENT_TARGET_TYPE.PERFORMER,
            performerId: performer._id
          }
        ],
        couponInfo: null,
        status: PAYMENT_STATUS.CREATED,
        paymentResponseInfo: null,
        paymentCardId
      });
    }
    return 'success';
  }

  public async findCheckoutProduct(productId: string, productType: string) {
    let productInfo = null;
    // Unlock POST
    if (productType === CHECKOUT_TYPE.FEED) {
      const feed = await this.feedService.findById(productId);
      if (!feed) throw new NotFoundException('Post was not found');
      if (!feed?.isSale || !feed?.price) throw new HttpException('Post cannot be purchased', 400);
      productInfo = new FeedDto(feed);
      return productInfo;
    }
    // Unlock Product
    if (productType === CHECKOUT_TYPE.PRODUCT) {
      const product = await this.productService.findById(productId);
      if (!product) throw new NotFoundException('Product was not found');
      productInfo = new ProductDto(product);
      return productInfo;
    }
    // Unlock Video
    if (productType === CHECKOUT_TYPE.VIDEO) {
      const video = await this.videoService.findById(productId);
      if (!video) throw new NotFoundException('Video was not found');
      if (!video?.isSale || !video?.price) throw new HttpException('Video cannot be purchased', 400);
      productInfo = new VideoDto(video);
      return productInfo;
    }
    return productInfo;
  }

  public async createPaymentTokenFeed(feed: FeedDto, user: UserDto, status?: string) {
    const paymentGateway = SettingService.getValueByKey(SETTING_KEYS.PAYMENT_GATEWAY) || 'stripe';
    const paymentTransaction = new this.TransactionModel();
    paymentTransaction.paymentGateway = paymentGateway;
    paymentTransaction.originalPrice = feed.price;
    paymentTransaction.source = PURCHASE_ITEM_TARGET_SOURCE.USER;
    paymentTransaction.sourceId = user._id;
    paymentTransaction.target = PURCHASE_ITEM_TARTGET_TYPE.FEED;
    paymentTransaction.targetId = toObjectId(feed._id);
    paymentTransaction.performerId = toObjectId(feed.fromSourceId);
    paymentTransaction.type = PURCHASE_ITEM_TYPE.FEED;
    paymentTransaction.totalPrice = feed.price;
    paymentTransaction.products = [
      {
        name: 'Purchase post feed',
        description: feed.text,
        price: feed.price,
        productId: toObjectId(feed._id),
        productType: PURCHASE_ITEM_TARTGET_TYPE.FEED,
        performerId: toObjectId(feed.fromSourceId),
        quantity: 1
      }
    ];
    paymentTransaction.status = status || PURCHASE_ITEM_STATUS.SUCCESS;
    return paymentTransaction.save();
  }

  public async createPaymentGift(user: UserDto, performerId: string | Types.ObjectId, payload: SendTipsPayload, status?: string) {
    const {
      price, conversationId, streamType
    } = payload;
    const paymentGateway = SettingService.getValueByKey(SETTING_KEYS.PAYMENT_GATEWAY) || 'stripe';
    const performer = await this.performerService.findById(performerId);
    const paymentTransaction = new this.TransactionModel();
    paymentTransaction.paymentGateway = paymentGateway;
    paymentTransaction.originalPrice = price;
    paymentTransaction.totalPrice = price;
    paymentTransaction.source = 'user';
    paymentTransaction.sourceId = user._id;
    paymentTransaction.target = conversationId && streamType
      ? PURCHASE_ITEM_TARTGET_TYPE.STREAM
      : PURCHASE_ITEM_TARTGET_TYPE.PERFORMER;
    paymentTransaction.targetId = performer._id;
    paymentTransaction.performerId = performer._id;
    paymentTransaction.type = conversationId && streamType
      ? PURCHASE_ITEM_TYPE.STREAM_TIP
      : PURCHASE_ITEM_TYPE.TIP;
    paymentTransaction.products = [
      {
        name: `Tip to ${performer.name || performer.username || performer._id}`,
        description: `Tip $${price} to ${performer.name
          || performer.username
          || performer._id}`,
        price,
        productId: performer._id,
        productType: PURCHASE_ITEM_TARTGET_TYPE.PERFORMER,
        performerId: performer._id,
        quantity: 1
      }
    ];
    paymentTransaction.status = status || PURCHASE_ITEM_STATUS.SUCCESS;
    await paymentTransaction.save();
    await this.queueEventService.publish(
      TRANSACTION_SUCCESS_CHANNEL,
      {
        channel: TRANSACTION_SUCCESS_CHANNEL,
        eventName: EVENT.CREATED,
        data: new PaymentDto(paymentTransaction)
      }
    );
    return paymentTransaction;
  }

  public async createPaymentTokenVideo(video: VideoDto, user: UserDto, status?: string) {
    const paymentGateway = SettingService.getValueByKey(SETTING_KEYS.PAYMENT_GATEWAY) || 'stripe';
    const paymentTransaction = new this.TransactionModel();
    paymentTransaction.paymentGateway = paymentGateway;
    paymentTransaction.originalPrice = video.price;
    paymentTransaction.source = PURCHASE_ITEM_TARGET_SOURCE.USER;
    paymentTransaction.sourceId = user._id;
    paymentTransaction.target = PURCHASE_ITEM_TARTGET_TYPE.VIDEO;
    paymentTransaction.targetId = video._id;
    paymentTransaction.performerId = video.performerId;
    paymentTransaction.type = PURCHASE_ITEM_TYPE.VIDEO;
    paymentTransaction.totalPrice = video.price;
    paymentTransaction.products = [
      {
        name: video.title,
        description: `purchase video ${video.title}`,
        price: video.price,
        productId: video._id,
        productType: PURCHASE_ITEM_TARTGET_TYPE.VIDEO,
        performerId: video.performerId,
        quantity: 1
      }
    ];
    paymentTransaction.status = status || PURCHASE_ITEM_STATUS.SUCCESS;
    return paymentTransaction.save();
  }

  public async createPaymentTokenProduct(
    products: any[],
    totalPrice: number,
    user: UserDto,
    status?: string
  ) {
    const paymentGateway = SettingService.getValueByKey(SETTING_KEYS.PAYMENT_GATEWAY) || 'stripe';
    const paymentTransaction = new this.TransactionModel();
    paymentTransaction.paymentGateway = paymentGateway;
    paymentTransaction.originalPrice = totalPrice;
    paymentTransaction.source = PURCHASE_ITEM_TARGET_SOURCE.USER;
    paymentTransaction.sourceId = user._id;
    paymentTransaction.target = PURCHASE_ITEM_TARTGET_TYPE.PRODUCT;
    paymentTransaction.targetId = products[0] && products[0].productId;
    paymentTransaction.performerId = products[0] && products[0].performerId;
    paymentTransaction.type = PURCHASE_ITEM_TYPE.PRODUCT;
    paymentTransaction.totalPrice = totalPrice;
    paymentTransaction.products = products;
    paymentTransaction.status = status || PURCHASE_ITEM_STATUS.SUCCESS;
    return paymentTransaction.save();
  }

  public async checkBought(item: any, type: PurchaseItemType, user: UserDto) {
    if (!user) return false;
    if (
      `${user._id}` === `${item.performerId}`
      || `${user._id}` === `${item.fromSourceId}`
    ) { return true; }
    const transaction = await this.TransactionModel.findOne({
      type,
      targetId: item._id,
      sourceId: user._id,
      status: PURCHASE_ITEM_STATUS.SUCCESS
    });
    return !!transaction;
  }

  public async createTeamPaymentTip(user: UserDto, teamId: string | Types.ObjectId, payload: SendTipsPayload, status?: string) {
    const {
      price
    } = payload;
    const paymentGateway = SettingService.getValueByKey(SETTING_KEYS.PAYMENT_GATEWAY) || 'stripe';
    const team = await this.teamService.findById(teamId);
    const paymentTransaction = new this.TransactionModel();
    paymentTransaction.paymentGateway = paymentGateway;
    paymentTransaction.originalPrice = price;
    paymentTransaction.totalPrice = price;
    paymentTransaction.source = 'user';
    paymentTransaction.sourceId = user._id;
    paymentTransaction.target = PURCHASE_ITEM_TARTGET_TYPE.TEAM;
    paymentTransaction.targetId = team._id;
    paymentTransaction.teamId = team._id;
    paymentTransaction.type = PURCHASE_ITEM_TYPE.TIP;
    paymentTransaction.products = [
      {
        name: `Tip to team ${team.name || team._id}`,
        description: `Tip $${price} to team ${team.name
          || team._id}`,
        price,
        productId: team._id,
        productType: PURCHASE_ITEM_TARTGET_TYPE.PERFORMER,
        teamId: team._id,
        quantity: 1
      }
    ];
    paymentTransaction.status = status || PURCHASE_ITEM_STATUS.SUCCESS;
    await paymentTransaction.save();
    await this.queueEventService.publish(
      TRANSACTION_SUCCESS_CHANNEL,
      {
        channel: TRANSACTION_SUCCESS_CHANNEL,
        eventName: EVENT.CREATED,
        data: new PaymentDto(paymentTransaction)
      }
    );
    return paymentTransaction;
  }
}
