import {
  Injectable, Inject, forwardRef, HttpException
} from '@nestjs/common';
import { Model } from 'mongoose';
import { SettingService } from 'src/modules/settings';
import { SETTING_KEYS } from 'src/modules/settings/constants';
import { UserDto } from 'src/modules/user/dtos';
import Iugu, { IuguClient } from 'iugu-node-sdk';
import { PerformerDto } from 'src/modules/performer/dtos';
import { SubscriptionModel } from 'src/modules/subscription/models/subscription.model';
import { SUBSCRIPTION_PLAN_MODEL_PROVIDER } from '../providers';
import { PaymentTransactionModel, SubscriptionPlanModel } from '../models';
import { AuthoriseCardPayload } from '../payloads/authorise-card.payload';
import { CustomerCardService } from './customer-card.service';
import { PaymentDto } from '../dtos';
import { PAYMENT_TYPE } from '../constants';

interface SingleCharge {
  user: UserDto,
  transaction: PaymentDto;
  cardId: string;
}

@Injectable()
export class IuguService {
  constructor(
    @Inject(forwardRef(() => CustomerCardService))
    private readonly customerCardService: CustomerCardService,
    @Inject(SUBSCRIPTION_PLAN_MODEL_PROVIDER)
    private readonly subscriptionPlanModel: Model<SubscriptionPlanModel>

  ) { }

  private async init() {
    const apiKey = SettingService.getValueByKey(SETTING_KEYS.IUGU_API_TOKEN);
    Iugu.setApiKey(apiKey);
  }

  private async retrieveCustomer(user: UserDto) {
    const isProduction = SettingService.getValueByKey(SETTING_KEYS.IUGU_PRODUCTION_MODE);
    const query = {
      source: user.isPerformer ? 'performer' : 'user',
      sourceId: user._id,
      paymentGateway: 'iugu',
      isProduction
    };
    let customer = await this.customerCardService.findOneCustomer(query);
    if (customer) return customer;
    await this.init();
    const data: IuguClient = await Iugu.customers.create({
      name: (user.firstName && user.lastName && `${user.firstName} ${user.lastName}`) || user.name || user.username,
      email: user.email
    });
    customer = await this.customerCardService.createCustomer({
      ...query,
      createdAt: new Date(),
      updatedAt: new Date(),
      customerId: data.id,
      name: data.name,
      email: data.email
    });
    return customer;
  }

  private async setDefaultPaymentMethod(customer: any, cardId: string) {
    await Iugu.customers.update(
      {
        default_payment_method_id: cardId
      }, { id: customer.customerId }
    );
  }

  public async authoriseCard(user: UserDto, payload: AuthoriseCardPayload) {
    try {
      const {
        last4Digits, holderName, year, month, brand, token
      } = payload;
      const isProduction = SettingService.getValueByKey(SETTING_KEYS.IUGU_PRODUCTION_MODE);
      const customer = await this.retrieveCustomer(user);
      const query = {
        source: user.isPerformer ? 'performer' : 'user',
        sourceId: user._id,
        customerId: customer.customerId,
        paymentGateway: 'iugu',
        isProduction,
        last4Digits,
        year,
        month,
        brand
      };
      let card = await this.customerCardService.findOneCard(query);
      if (card) return card;
      await this.init();
      const data = await Iugu.customers.createPaymentMethod({
        description: `Credit card - ${customer.customerId}`,
        token,
        set_as_default: true
      }, {
        customer_id: customer.customerId
      });
      card = await this.customerCardService.createCard({
        ...query,
        createdAt: new Date(),
        updatedAt: new Date(),
        holderName,
        token: data.id
      });
      return card;
    } catch (e) {
      throw new HttpException(e?.response?.data?.errors || 'Error occured, please try again later', 422);
    }
  }

  public async removeCard(user: UserDto, cardId: string) {
    try {
      const customer = await this.retrieveCustomer(user);
      await this.init();
      await Iugu.customers.deletePaymentMethod({}, {
        customer_id: customer.customerId,
        paymentMethodId: cardId
      });
    } catch (e) {
      throw new HttpException(e?.response?.data?.errors || 'Error occured, please try again later', 422);
    }
  }

  public async singleCharge(payload: SingleCharge) {
    const { cardId, transaction, user } = payload;
    try {
      const customer = await this.retrieveCustomer(user);
      await this.init();
      // const invoice = await Iugu.invoices.create({
      //   email: user.email,
      //   due_date: moment().add(1, 'day').format('YYYY-MM-DD'),
      //   return_url: `${process.env.USER_URL}/user/payment-history`,
      //   expired_url: `${process.env.USER_URL}/payment/cancel`,
      //   notification_url: 'https://webhook.site/55b24e47-6224-460d-9be6-910b6f1631a3',
      //   payer: {
      //     address: {
      //       street: 'Conselheiro Lafayetti',
      //       number: '155',
      //       district: 'São Paulo',
      //       city: 'São Caetano do Sul',
      //       state: 'SP',
      //       zip_code: '09550-000',
      //       complement: 'AP 61'
      //     },
      //     cpf_cnpj: '07960929661',
      //     name: 'iugu'
      //   },
      //   // token: cardId,
      //   customer_id: customer.customerId,
      //   order_id: transaction._id.toString(),
      //   items: [{
      //     description: transaction.products[0].description,
      //     quantity: 1,
      //     price_cents: transaction.totalPrice * 100
      //   }]
      // });
      const charge = await Iugu.charge.create({
        order_id: transaction._id.toString(),
        customer_payment_method_id: cardId,
        customer_id: customer.customerId,
        email: user.email,
        items: [{
          description: transaction.products[0].description,
          quantity: 1,
          price_cents: Math.round(transaction.totalPrice * 100)
        }]
      });
      return charge;
    } catch (e) {
      throw new HttpException(e?.response?.data?.errors || 'Error occured, please try again later', 422);
    }
  }

  private async retrievePlan(performer: PerformerDto, type: string) {
    // eslint-disable-next-line no-nested-ternary
    const name = type === PAYMENT_TYPE.MONTHLY_SUBSCRIPTION ? 'Monthly subscription' : type === PAYMENT_TYPE.YEARLY_SUBSCRIPTION ? 'Yearly subscription' : `Free subscription in ${performer?.durationFreeSubscriptionDays} days`;
    // eslint-disable-next-line no-nested-ternary
    const price = type === PAYMENT_TYPE.MONTHLY_SUBSCRIPTION ? performer.monthlyPrice : type === PAYMENT_TYPE.YEARLY_SUBSCRIPTION ? performer.yearlyPrice : 0;
    const interval = type === PAYMENT_TYPE.YEARLY_SUBSCRIPTION ? 12 : 1;
    let plan = await this.subscriptionPlanModel.findOne({
      performerId: performer._id,
      subscriptionType: type
    });
    const identifier = `${type}_${performer._id}`;
    let data = await Iugu.plans.retrieveByIdentifier({}, { identifier });
    if (data) {
      if (plan && plan?.planId === identifier) {
        return plan;
      }
      plan = await this.subscriptionPlanModel.create({
        performerId: performer._id,
        subscriptionType: type,
        price,
        planId: identifier,
        metaData: data
      });
      return plan;
    }
    data = await Iugu.plans.create({
      name: `${name} ${performer?.name || performer?.username || `${performer?.firstName} ${performer?.lastName}`}`,
      identifier: `${type}_${performer._id}`,
      interval,
      interval_type: 'months',
      value_cents: 0,
      payable_with: ['credit_card'],
      max_cycles: 0
    });
    plan = await this.subscriptionPlanModel.create({
      performerId: performer._id,
      subscriptionType: type,
      price,
      planId: identifier,
      metaData: data
    });
    return plan;
  }

  public async createSubscription(transaction: PaymentTransactionModel, performer: PerformerDto, user: UserDto, cardId: string) {
    await this.init();
    const plan = await this.retrievePlan(performer, transaction.type);
    const customer = await this.retrieveCustomer(user);
    // To update default card
    cardId && await this.setDefaultPaymentMethod(customer, cardId);
    try {
      // eslint-disable-next-line no-nested-ternary
      const name = transaction.type === PAYMENT_TYPE.MONTHLY_SUBSCRIPTION ? 'Monthly subscription' : transaction.type === PAYMENT_TYPE.YEARLY_SUBSCRIPTION ? 'Yearly subscription' : `Free subscription in ${performer?.durationFreeSubscriptionDays} days`;
      // eslint-disable-next-line no-nested-ternary
      const price = transaction.type === PAYMENT_TYPE.MONTHLY_SUBSCRIPTION ? performer.monthlyPrice : transaction.type === PAYMENT_TYPE.YEARLY_SUBSCRIPTION ? performer.yearlyPrice : 0;
      const subscription = await Iugu.subscriptions.create({
        plan_identifier: plan.planId,
        customer_id: customer.customerId,
        payable_with: ['credit_card'],
        suspend_on_invoice_expired: true,
        only_on_charge_success: true,
        custom_variables: [{
          name: 'transactionId',
          value: transaction._id
        }],
        subitems: [
          {
            description: name,
            price_cents: Math.round(price * 100),
            quantity: 1,
            recurrent: true
          }
        ]
      });
      return subscription;
    } catch (e) {
      throw new HttpException(e?.response?.data?.errors || 'Error occured, please try again later', 422);
    }
  }

  public async cancelSubscription(subscription: SubscriptionModel) {
    try {
      await this.init();
      await Iugu.subscriptions.del(undefined, {
        id: subscription.subscriptionId
      });
    } catch (e) {
      throw new HttpException(e?.response?.data?.errors || 'Error occured, please try again later', 422);
    }
  }
}
