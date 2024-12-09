import { MongoDBModule } from 'src/kernel';
import {
  Module, forwardRef
} from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { PerformerModule } from '../performer/performer.module';
import { orderProviders, shippingAddressProviders } from './providers';
import { OrderService, ShippingAddressService } from './services';
import { OrderController, ShippingAddressController } from './controllers';
import { OrderListener } from './listeners';
import { UserModule } from '../user/user.module';
import { TokenTransactionModule } from '../token-transaction/token-transaction.module';
import { PerformerAssetsModule } from '../performer-assets/performer-assets.module';
import { MailerModule } from '../mailer/mailer.module';
import { FileModule } from '../file/file.module';
import { SubscriptionModule } from '../subscription/subscription.module';

@Module({
  imports: [
    MongoDBModule,

    forwardRef(() => AuthModule),
    forwardRef(() => UserModule),
    forwardRef(() => PerformerModule),
    forwardRef(() => PerformerAssetsModule),
    forwardRef(() => TokenTransactionModule),
    forwardRef(() => MailerModule),
    forwardRef(() => FileModule),
    forwardRef(() => SubscriptionModule)

  ],
  providers: [
    ...orderProviders,
    ...shippingAddressProviders,
    OrderService,
    OrderListener,
    ShippingAddressService
  ],
  controllers: [
    OrderController,
    ShippingAddressController
  ],
  exports: [
    ...orderProviders,
    OrderService,
    ShippingAddressService
  ]
})
export class OrderModule { }
