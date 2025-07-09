import { Module, forwardRef } from '@nestjs/common';
import { MongoDBModule } from 'src/kernel';
import { ModerationModule } from 'src/modules/moderation/moderation.module';
import { AuthModule } from '../auth/auth.module';
import { StorageModule } from '../storage/storage.module';

import { fileProviders } from './providers';
import { FileController } from './controllers/file.controller';
import {
  FileService, VideoFileService, AudioFileService, ImageService
} from './services';

@Module({
  imports: [
    MongoDBModule,
    forwardRef(() => AuthModule),
    forwardRef(() => StorageModule),
    forwardRef(() => ModerationModule)
  ],
  providers: [
    ...fileProviders,
    FileService,
    ImageService,
    VideoFileService,
    AudioFileService],
  controllers: [FileController],
  exports: [
    ...fileProviders,
    FileService]
})
export class FileModule { }
