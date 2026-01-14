import { Module, forwardRef } from '@nestjs/common';
import { MongoDBModule } from 'src/kernel';
import { AuthModule } from '../auth/auth.module';
import { PerformerModule } from '../performer/performer.module';
import { TeamModule } from '../team/team.module';
import { suggestedTopicProviders } from './providers';
import {
  SuggestedTopicService,
  SuggestedTopicViewService,
  SuggestedTopicSelectionService
} from './services';
import {
  AdminSuggestedTopicController,
  SuggestedTopicController
} from './controllers';

@Module({
  imports: [
    MongoDBModule,
    forwardRef(() => AuthModule),
    forwardRef(() => PerformerModule),
    forwardRef(() => TeamModule)
  ],
  providers: [
    ...suggestedTopicProviders,
    SuggestedTopicService,
    SuggestedTopicViewService,
    SuggestedTopicSelectionService
  ],
  controllers: [
    AdminSuggestedTopicController,
    SuggestedTopicController
  ],
  exports: [
    SuggestedTopicService,
    SuggestedTopicViewService,
    SuggestedTopicSelectionService
  ]
})
export class SuggestedTopicModule { }
