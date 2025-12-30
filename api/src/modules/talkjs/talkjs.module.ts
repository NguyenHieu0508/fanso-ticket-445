import { Module, forwardRef } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { AuthModule } from 'src/modules/auth/auth.module';
import { FeedModule } from 'src/modules/feed/feed.module';
import { TeamModule } from 'src/modules/team/team.module';
import { PerformerModule } from 'src/modules/performer/performer.module';
import { UserModule } from 'src/modules/user/user.module';
import { SettingModule } from 'src/modules/settings/setting.module';
import { SubscriptionModule } from 'src/modules/subscription/subscription.module';
import { TalkjsService } from './services/talkjs.service';
import { TalkjsController } from './controllers/talkjs.controller';
import { TalkjsSettingsListener } from './listeners/talkjs-settings.listener';

@Module({
  imports: [
    HttpModule,
    forwardRef(() => AuthModule),
    forwardRef(() => FeedModule),
    forwardRef(() => TeamModule),
    forwardRef(() => PerformerModule),
    forwardRef(() => UserModule),
    forwardRef(() => SettingModule),
    forwardRef(() => SubscriptionModule)
  ],
  providers: [TalkjsService, TalkjsSettingsListener],
  controllers: [TalkjsController],
  exports: [TalkjsService]
})
export class TalkjsModule { }
