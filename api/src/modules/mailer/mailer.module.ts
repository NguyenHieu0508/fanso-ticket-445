import { Module, forwardRef } from '@nestjs/common';
import { MongoDBModule } from 'src/kernel';
import { MongooseModule } from '@nestjs/mongoose';
import {
  EmailSent, EmailSentSchema, SendgridLog, SendgridLogSchema
} from 'src/modules/mailer/schemas';
import { AdminMailerController, MailerController } from 'src/modules/mailer/controllers';
import { RedisModule } from '@liaoliaots/nestjs-redis';
import { AuthModule } from '../auth/auth.module';
import { SettingModule } from '../settings/setting.module';
import { EmailSentService, MailerService } from './services';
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
    RedisModule.forRoot({
      closeClient: true,
      config: {
        host: process.env.REDIS_HOST || '127.0.0.1',
        port: parseInt(process.env.REDIS_PORT, 10) || 6379,
        db: parseInt(process.env.REDIS_DB, 10) || 0,
        password: process.env.REDIS_PASSWORD || undefined,
        keyPrefix: process.env.REDIS_PREFIX || undefined
      }
    }),
    forwardRef(() => AuthModule),
    forwardRef(() => SettingModule)
  ],
  providers: [MailerService, EmailSentService, ...emailTemplateProviders],
  controllers: [MailerController, AdminMailerController],
  exports: [MailerService]
})
export class MailerModule { }
