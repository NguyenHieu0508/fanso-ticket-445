import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TeamModule } from 'src/modules/team/team.module';
import { MailerModule } from 'src/modules/mailer/mailer.module';
import { FileModule } from 'src/modules/file/file.module';
import { AuthModule } from '../auth/auth.module';
import { UserModule } from '../user/user.module';
import { TeamInvitation, TeamInvitationSchema } from './schemas';
import { TeamInvitationService } from './services';
import { TeamInvitationController } from './controllers';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: TeamInvitation.name,
        schema: TeamInvitationSchema
      }
    ]),
    forwardRef(() => AuthModule),
    forwardRef(() => UserModule),
    forwardRef(() => TeamModule),
    forwardRef(() => MailerModule),
    forwardRef(() => FileModule)
  ],
  providers: [TeamInvitationService],
  controllers: [TeamInvitationController],
  exports: [TeamInvitationService]
})
export class TeamInvitationModule { }
