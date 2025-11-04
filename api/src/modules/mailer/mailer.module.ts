import { Module, forwardRef } from '@nestjs/common';
import { MongoDBModule } from 'src/kernel';
import { MongooseModule } from '@nestjs/mongoose';
import {
  EmailSent, EmailSentSchema, SendgridLog, SendgridLogSchema
} from 'src/modules/mailer/schemas';
import { AdminMailerController, MailerController } from 'src/modules/mailer/controllers';
import { AuthModule } from '../auth/auth.module';
import { SettingModule } from '../settings/setting.module';
import { AdminEmailSentService, MailerService } from './services';
import { emailTemplateProviders } from './providers';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: EmailSent.name,
        schema: EmailSentSchema
      },
      {
        name: SendgridLog.name,
        schema: SendgridLogSchema
      }
    ]),
    MongoDBModule,
    forwardRef(() => AuthModule),
    forwardRef(() => SettingModule)
  ],
  providers: [MailerService, AdminEmailSentService, ...emailTemplateProviders],
  controllers: [MailerController, AdminMailerController],
  exports: [MailerService]
})
export class MailerModule { }
