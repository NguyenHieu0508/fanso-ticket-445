import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module';
import { UserModule } from '../user/user.module';
import { PerformerModule } from '../performer/performer.module';
import { MailerModule } from '../mailer/mailer.module';
import { BoosterGroupService } from './services';
import { BoosterGroup, BoosterGroupSchema } from './schemas';
import { BoosterGroupController } from './controllers';
import { BoosterGroupListener } from './listeners';
import { TwilioModule } from '../twilio/twilio.module';
import { MessageModule } from '../message/message.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: BoosterGroup.name,
        schema: BoosterGroupSchema
      }
    ]),
    forwardRef(() => AuthModule),
    forwardRef(() => UserModule),
    forwardRef(() => PerformerModule),
    forwardRef(() => MailerModule),
    forwardRef(() => TwilioModule),
    forwardRef(() => MessageModule)
  ],
  providers: [BoosterGroupService, BoosterGroupListener],
  controllers: [BoosterGroupController],
  exports: [BoosterGroupService]
})
export class BoosterGroupModule { }
