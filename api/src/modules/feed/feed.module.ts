import { Module, forwardRef } from '@nestjs/common';
import { MongoDBModule, AgendaModule } from 'src/kernel';
import { SubscriptionModule } from 'src/modules/subscription/subscription.module';
import { ModerationModule } from 'src/modules/moderation/moderation.module';
import { BoosterGroupModule } from 'src/modules/booster-group/booster-group.module';
import { Moderation, ModerationSchema } from 'src/modules/moderation/schemas/moderation.schema';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module';
import {
  feedProviders, pollProviders, voteProviders, scheduledStreamNotificationProviders, feedSourceProviders
} from './providers';
import { FeedFileService, FeedService } from './services';
import {
  AdminFeedController, PerformerFeedController, UserFeedController
} from './controllers';
import {
  ReactionFeedListener, CommentFeedListener, PollFeedListener,
  DeletePerformerFeedListener
} from './listeners';
import { FileModule } from '../file/file.module';
import { PerformerModule } from '../performer/performer.module';
import { PaymentModule } from '../payment/payment.module';

import { ReactionModule } from '../reaction/reaction.module';
import { TokenTransactionModule } from '../token-transaction/token-transaction.module';
import { FollowModule } from '../follow/follow.module';
import { ScheduledFeedAgendaJob, ScheduledStreamNofificationAgendaJob } from './jobs';
import { MailerModule } from '../mailer/mailer.module';
import { UserModule } from '../user/user.module';
import { BlockModule } from '../block/block.module';
import { CommentModule } from '../comment/comment.module';
import { TeamModule } from '../team/team.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Moderation.name,
        schema: ModerationSchema
      }
    ]),
    MongoDBModule,
    AgendaModule.register(),
    forwardRef(() => AuthModule),
    forwardRef(() => FileModule),
    forwardRef(() => PerformerModule),
    forwardRef(() => UserModule),
    forwardRef(() => ReactionModule),
    forwardRef(() => SubscriptionModule),
    forwardRef(() => TokenTransactionModule),
    forwardRef(() => FollowModule),
    forwardRef(() => MailerModule),
    forwardRef(() => BlockModule),
    forwardRef(() => CommentModule),
    forwardRef(() => PaymentModule),
    forwardRef(() => TeamModule),
    forwardRef(() => ModerationModule),
    forwardRef(() => BoosterGroupModule)

  ],
  providers: [
    ...feedProviders,
    ...pollProviders,
    ...voteProviders,
    ...scheduledStreamNotificationProviders,
    ...feedSourceProviders,
    FeedService, FeedFileService,
    ReactionFeedListener,
    CommentFeedListener,
    PollFeedListener,
    DeletePerformerFeedListener,
    ScheduledFeedAgendaJob,
    ScheduledStreamNofificationAgendaJob
  ],
  controllers: [
    AdminFeedController,
    PerformerFeedController,
    UserFeedController],
  exports: [
    ...feedProviders,
    ...feedSourceProviders,
    FeedService
  ]
})
export class FeedModule { }
