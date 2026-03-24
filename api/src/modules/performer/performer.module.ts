import { Module, forwardRef } from '@nestjs/common';
import { MongoDBModule, AgendaModule } from 'src/kernel';
import { UtilsModule } from 'src/modules/utils/utils.module';
import { PerformerStripeJob } from 'src/modules/performer/job';
import { MongooseModule } from '@nestjs/mongoose';
import { Team, TeamSchema } from 'src/modules/team/schemas';
import { TwilioModule } from 'src/modules/twilio/twilio.module';
import { AuthModule } from '../auth/auth.module';
import { SubscriptionModule } from '../subscription/subscription.module';
import { SettingModule } from '../settings/setting.module';
import { performerProviders } from './providers';
import {
  CategoryService, CategorySearchService, PerformerService, PerformerSearchService, OnboardingService,
  SchoolService
} from './services';
import {
  CategoryController, AdminCategoryController, AdminPerformerController, PerformerController,
  AdminOtherSchoolController,
  SchoolController
} from './controllers';
import { UserModule } from '../user/user.module';
import { FileModule } from '../file/file.module';
import { PerformerAssetsModule } from '../performer-assets/performer-assets.module';
import { ReactionModule } from '../reaction/reaction.module';
import { MailerModule } from '../mailer/mailer.module';
import { BlockModule } from '../block/block.module';
import { TeamModule } from '../team/team.module';
import { BoosterGroupModule } from '../booster-group/booster-group.module';

import {
  PerformerAssetsListener, PerformerConnectedListener, UpdatePerformerStatusListener,
  CategoryDeletedListener, PerformerSubscriptionStatsListener,
  DeletePerformerListener
} from './listeners';
import { FollowModule } from '../follow/follow.module';
import { PaymentModule } from '../payment/payment.module';
import { FeedModule } from '../feed/feed.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Team.name,
        schema: TeamSchema
      }
    ]),
    MongoDBModule,
    AgendaModule.register(),
    // inject user module because we request guard from auth, need to check and fix dependencies if not needed later
    forwardRef(() => UserModule),
    forwardRef(() => AuthModule),
    forwardRef(() => FileModule),
    forwardRef(() => SubscriptionModule),
    forwardRef(() => PerformerAssetsModule),
    forwardRef(() => UtilsModule),
    forwardRef(() => MailerModule),
    forwardRef(() => SettingModule),
    forwardRef(() => ReactionModule),
    forwardRef(() => BlockModule),
    forwardRef(() => FollowModule),
    forwardRef(() => PaymentModule),
    forwardRef(() => TeamModule),
    forwardRef(() => TwilioModule),
    forwardRef(() => BoosterGroupModule),
    forwardRef(() => FeedModule)
  ],
  providers: [
    ...performerProviders,
    CategoryService,
    CategorySearchService,
    PerformerService,
    PerformerSearchService,
    OnboardingService,
    PerformerAssetsListener,
    PerformerConnectedListener,
    UpdatePerformerStatusListener,
    CategoryDeletedListener,
    PerformerSubscriptionStatsListener,
    PerformerStripeJob,
    SchoolService,
    DeletePerformerListener
  ],
  controllers: [
    CategoryController,
    AdminCategoryController,
    AdminPerformerController,
    PerformerController,
    AdminOtherSchoolController,
    SchoolController

  ],
  exports: [
    ...performerProviders,
    PerformerService,
    PerformerSearchService,
    SchoolService
  ]
})
export class PerformerModule { }
