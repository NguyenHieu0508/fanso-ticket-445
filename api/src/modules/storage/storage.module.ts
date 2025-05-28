import { Module, DynamicModule, forwardRef } from '@nestjs/common';
import { SettingModule } from '../settings/setting.module';
import { S3StorageService, S3ConfigurationService } from './services';

@Module({
  imports: [
    forwardRef(() => SettingModule)
  ],
  providers: [
    S3ConfigurationService,
    S3StorageService
  ],
  exports: [
    S3StorageService
  ]
})
export class StorageModule {
  static forRoot(): DynamicModule {
    return {
      global: true,
      module: StorageModule
    };
  }
}
