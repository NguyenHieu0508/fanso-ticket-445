import { MongoDBModule } from 'src/kernel';
import {
  Module, forwardRef, NestModule, MiddlewareConsumer
} from '@nestjs/common';
import { CouponModule } from 'src/modules/coupon/coupon.module';
import { RequestLoggerMiddleware } from 'src/modules/logger/request-log.middleware';
import { OrderModule } from 'src/modules/order/order.module';
import { StripeConnectJob } from 'src/modules/payment/job';
import { AuthModule } from '../auth/auth.module';
import { PerformerModule } from '../performer/performer.module';
import { FeedModule } from '../feed/feed.module';
import { PerformerAssetsModule } from '../performer-assets/performer-assets.module';

import { paymentProviders } from './providers';
import { SettingModule } from '../settings/setting.module';
import { MailerModule } from '../mailer/mailer.module';
import {
  CCBillService, PaymentService, PaymentSearchService,
  StripeService, CustomerCardService, WebhooksPaymentService
} from './services';
import {
  PaymentController, AdminPaymentTransactionController, PaymentTransactionController,
  CancelSubscriptionController, PaymentWebhookController,
  StripeController, PaymentCardController
} from './controllers';
import {
  TransactionMailerListener, UpdateUserBalanceListener, SettingsUpdatedListener, StripeRequirementListener
} from './listeners';
import { UserModule } from '../user/user.module';
import { SubscriptionModule } from '../subscription/subscription.module';
import { SocketModule } from '../socket/socket.module';
import { PayoutRequestModule } from '../payout-request/payout.module';
import { EarningModule } from '../earning/earning.module';

import { TokenTransactionModule } from '../token-transaction/token-transaction.module';
import { MessageModule } from '../message/message.module';
import { TeamModule } from '../team/team.module';

@Module({
  imports: [
    MongoDBModule,

    SocketModule,
    forwardRef(() => UserModule),
    forwardRef(() => AuthModule),
    forwardRef(() => PerformerModule),
    forwardRef(() => SettingModule),
    forwardRef(() => CouponModule),
    forwardRef(() => MailerModule),
    forwardRef(() => SubscriptionModule),
    forwardRef(() => MailerModule),
    forwardRef(() => OrderModule),
    forwardRef(() => PayoutRequestModule),
    forwardRef(() => FeedModule),
    forwardRef(() => PerformerAssetsModule),
    forwardRef(() => TokenTransactionModule),
    forwardRef(() => MessageModule),
    forwardRef(() => EarningModule),
    forwardRef(() => TeamModule)
  ],
  providers: [
    ...paymentProviders,
    PaymentService,
    CCBillService,
    StripeService,
    PaymentSearchService,
    TransactionMailerListener,
    UpdateUserBalanceListener,
    SettingsUpdatedListener,
    StripeRequirementListener,
    CustomerCardService,
    WebhooksPaymentService,
    StripeConnectJob
  ],
  controllers: [
    PaymentController,
    AdminPaymentTransactionController,
    PaymentTransactionController,
    StripeController,
    CancelSubscriptionController,
    PaymentWebhookController,
    PaymentCardController
  ],
  exports: [
    ...paymentProviders,
    PaymentService,
    PaymentSearchService,
    StripeService
  ]
})

export class PaymentModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(RequestLoggerMiddleware)
      .forRoutes('/payment/*/callhook');
  }
}
