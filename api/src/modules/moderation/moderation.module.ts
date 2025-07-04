import { forwardRef, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from 'src/modules/auth/auth.module';
import { TeamModule } from 'src/modules/team/team.module';
import { FeedModule } from 'src/modules/feed/feed.module';
import { FileModule } from 'src/modules/file/file.module';
import { ModerationService, SightengineService } from 'src/modules/moderation/services';
import { ModerationController } from './controllers/moderation.controller';
import { Moderation, ModerationSchema } from './schemas/moderation.schema';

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
    forwardRef(() => FileModule)
  ],
  providers: [ModerationService, SightengineService],
  controllers: [ModerationController],
  exports: [ModerationService, SightengineService]
})
export class ModerationModule { }
