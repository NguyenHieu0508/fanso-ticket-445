import { forwardRef, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from 'src/modules/auth/auth.module';
import { TeamModule } from 'src/modules/team/team.module';
import { FeedModule } from 'src/modules/feed/feed.module';
import { FileModule } from 'src/modules/file/file.module';
import { ModerationService, SightengineService } from 'src/modules/moderation/services';
import { PerformerModule } from 'src/modules/performer/performer.module';
import { UserModule } from 'src/modules/user/user.module';
import { ModerationListener } from 'src/modules/moderation/listeners';
import { MailerModule } from 'src/modules/mailer/mailer.module';
import { Moderation, ModerationSchema } from './schemas/moderation.schema';
import { AdminModerationController, ModerationController } from './controllers';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Moderation.name,
        schema: ModerationSchema
      }
    ]),
    forwardRef(() => AuthModule),
    forwardRef(() => TeamModule),
    forwardRef(() => FeedModule),
    forwardRef(() => FileModule),
    forwardRef(() => PerformerModule),
    forwardRef(() => UserModule),
    forwardRef(() => MailerModule)
  ],
  providers: [ModerationService, SightengineService, ModerationListener],
  controllers: [ModerationController, AdminModerationController],
  exports: [ModerationService, SightengineService]
})
export class ModerationModule { }
