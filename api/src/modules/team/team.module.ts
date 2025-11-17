import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ActionTrackingModule } from 'src/modules/action-tracking/action-tracking.module';
import { TeamInvitationModule } from 'src/modules/team-invitation/team-invitation.module';
import { FeedModule } from 'src/modules/feed/feed.module';
import { ModerationModule } from 'src/modules/moderation/moderation.module';
import {
  EmailSent, EmailSentSchema, SendgridLog, SendgridLogSchema
} from 'src/modules/mailer/schemas';
import { AuthModule } from '../auth/auth.module';
import { UserModule } from '../user/user.module';
import { FileModule } from '../file/file.module';
import { PaymentModule } from '../payment/payment.module';
import { SubscriptionModule } from '../subscription/subscription.module';
import { PerformerModule } from '../performer/performer.module';
import { MessageModule } from '../message/message.module';
import { MailerModule } from '../mailer/mailer.module';
import { TeamService, TeamSearchService } from './services';
import { AdminTeamController } from './controllers/admin.team.controller';
import { TeamController } from './controllers/team.controller';
import {
  Team, TeamRole, TeamRoleSchema, TeamSchema
} from './schemas';
import { TeamListener } from './listeners/team.listener';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Team.name,
        schema: TeamSchema
      },
      {
        name: TeamRole.name,
        schema: TeamRoleSchema
      },
      {
        name: EmailSent.name,
        schema: EmailSentSchema
      },
      {
        name: SendgridLog.name,
        schema: SendgridLogSchema
      }
    ]),
    forwardRef(() => UserModule),
    forwardRef(() => AuthModule),
    forwardRef(() => FileModule),
    forwardRef(() => PerformerModule),
    forwardRef(() => PaymentModule),
    forwardRef(() => SubscriptionModule),
    forwardRef(() => MessageModule),
    forwardRef(() => MailerModule),
    forwardRef(() => ActionTrackingModule),
    forwardRef(() => TeamInvitationModule),
    forwardRef(() => FeedModule),
    forwardRef(() => ModerationModule)
  ],
  providers: [TeamService, TeamSearchService, TeamListener],
  controllers: [AdminTeamController, TeamController],
  exports: [TeamService, TeamSearchService]
})
export class TeamModule { }
