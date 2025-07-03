import { forwardRef, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from 'src/modules/auth/auth.module';
import { TeamModule } from 'src/modules/team/team.module';
import { ModerationService } from './services/moderation.service';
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
    forwardRef(() => TeamModule)
  ],
  providers: [ModerationService],
  controllers: [ModerationController],
  exports: [ModerationService]
})
export class ModerationModule { }
