import { Inject, Injectable } from '@nestjs/common';
import { Model } from 'mongoose';
import { QueueEventService } from 'src/kernel';
import { QueueEvent } from 'src/kernel/infras/queue/constants';
import { SETTING_CHANNEL, SETTING_KEYS } from 'src/modules/settings/constants';
import { SettingDto } from 'src/modules/settings/dtos';
import {
  PaymentCardModel, PaymentCustomerModel, StripeConnectAccountModel, SubscriptionPlanModel
} from '../models';
import {
  PAYMENT_CARD_MODEL_PROVIDER,
  PAYMENT_CUSTOMER_MODEL_PROVIDER,
  STRIPE_CONNECT_ACCOUNT_MODEL_PROVIDER,
  SUBSCRIPTION_PLAN_MODEL_PROVIDER
} from '../providers';

const PAYMENT_UPDATE_TOPIC = 'STRIPE_UPDATE_TOPIC';

@Injectable()
export class SettingsUpdatedListener {
  constructor(
    private readonly queueEventService: QueueEventService,
    @Inject(PAYMENT_CARD_MODEL_PROVIDER)
    private readonly paymentCardModel: Model<PaymentCardModel>,
    @Inject(PAYMENT_CUSTOMER_MODEL_PROVIDER)
    private readonly paymentCustomerModel: Model<PaymentCustomerModel>,
    @Inject(SUBSCRIPTION_PLAN_MODEL_PROVIDER)
    private readonly subscriptionPlanModel: Model<SubscriptionPlanModel>,
    @Inject(STRIPE_CONNECT_ACCOUNT_MODEL_PROVIDER)
    private readonly stripeConnectAccountModel: Model<StripeConnectAccountModel>
  ) {
    this.queueEventService.subscribe(
      SETTING_CHANNEL,
      PAYMENT_UPDATE_TOPIC,
      this.subscribe.bind(this)
    );
  }

  private async subscribe({ data: event }: QueueEvent<Record<string, any>>): Promise<void> {
    const { key, value, oldValue } = event.data as SettingDto;
    if (event.eventName !== 'update') return;
    if (![
      SETTING_KEYS.PAYMENT_GATEWAY,
      SETTING_KEYS.STRIPE_PUBLISHABLE_KEY,
      SETTING_KEYS.STRIPE_SECRET_KEY
    ].includes(key)) {
      return;
    }
    if (`${value}` !== `${oldValue}`) {
      // await this.paymentCardModel.deleteMany({ paymentGateway: 'stripe' });
      // await this.paymentCustomerModel.deleteMany({});
      // await this.subscriptionPlanModel.deleteMany({});
      // await this.stripeConnectAccountModel.deleteMany({});
    }
  }
}
