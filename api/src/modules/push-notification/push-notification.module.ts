import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongoDBModule } from 'src/kernel';
import { AuthModule } from '../auth/auth.module';
import { SettingModule } from '../settings/setting.module';
import { deviceTokenProviders } from './providers/device-token.provider';
import { PushNotificationService } from './services/push-notification.service';
import { PushNotificationListener } from './listeners/push-notification.listener';
import { PushNotificationController } from './controllers/push-notification.controller';

@Module({
  imports: [
    MongoDBModule,
    ConfigModule,
    AuthModule,
    SettingModule
  ],
  providers: [
    ...deviceTokenProviders,
    PushNotificationService,
    PushNotificationListener
  ],
  controllers: [PushNotificationController],
  exports: [PushNotificationService]
})
export class PushNotificationModule { }
