import { Module, forwardRef } from '@nestjs/common';
import { MongoDBModule } from 'src/kernel';
import { AuthModule } from '../auth/auth.module';
import { PerformerModule } from '../performer/performer.module';
import { TeamModule } from '../team/team.module';
import { PushNotificationModule } from '../push-notification/push-notification.module';
import { suggestedTopicProviders } from './providers';
import {
  SuggestedTopicService,
  SuggestedTopicViewService,
  SuggestedTopicSelectionService
} from './services';
import { AdminSuggestedTopicController, SuggestedTopicController } from './controllers';
import { SuggestedTopicNotificationJob } from './jobs';

@Module({
  imports: [
    MongoDBModule,
    forwardRef(() => AuthModule),
    forwardRef(() => PerformerModule),
    forwardRef(() => TeamModule),
    forwardRef(() => PushNotificationModule)
  ],
  providers: [
    ...suggestedTopicProviders,
    SuggestedTopicService,
    SuggestedTopicViewService,
    SuggestedTopicSelectionService,
    SuggestedTopicNotificationJob
  ],
  controllers: [AdminSuggestedTopicController, SuggestedTopicController],
  exports: [SuggestedTopicService, SuggestedTopicViewService, SuggestedTopicSelectionService]
})
export class SuggestedTopicModule { }
