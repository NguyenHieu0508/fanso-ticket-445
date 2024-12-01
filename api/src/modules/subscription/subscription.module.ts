import { Module, forwardRef } from '@nestjs/common';
import { AgendaModule, MongoDBModule } from 'src/kernel';
import { SubscriptionController } from './controllers/subscription.controller';
import { SubscriptionService } from './services/subscription.service';
import { subscriptionProviders } from './providers/subscription.provider';
import { TransactionSubscriptionListener } from './listeners/transaction-update.listener';
import { UserModule } from '../user/user.module';
import { AuthModule } from '../auth/auth.module';
import { PerformerModule } from '../performer/performer.module';
import { TeamModule } from '../team/team.module';

import { MailerModule } from '../mailer/mailer.module';
import { CountSubscriptionStatsJob } from './jobs/count-subscription-stats.job';

@Module({
  imports: [
    MongoDBModule,

    AgendaModule.register(),
    forwardRef(() => UserModule),
    forwardRef(() => AuthModule),
    forwardRef(() => PerformerModule),
    forwardRef(() => TeamModule),
    forwardRef(() => MailerModule)
  ],
  providers: [
    ...subscriptionProviders,
    SubscriptionService,
    TransactionSubscriptionListener,
    CountSubscriptionStatsJob
  ],
  controllers: [SubscriptionController],
  exports: [
    ...subscriptionProviders,
    SubscriptionService
  ]
})
export class SubscriptionModule { }
