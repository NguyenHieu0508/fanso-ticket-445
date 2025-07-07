import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { TeamModule } from 'src/modules/team/team.module';
import { AuthModule } from '../auth/auth.module';
import { UserModule } from '../user/user.module';
import { PerformerModule } from '../performer/performer.module';
import {
  ActionTracking,
  ActionTrackingSchema
} from './schemas';
import { ActionTrackingService, AdminActionTrackingService } from '../action-tracking/services';
import { ActionTrackingController, AdminActionTrackingController } from '../action-tracking/controllers';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: ActionTracking.name,
        schema: ActionTrackingSchema
      }
    ]),
    forwardRef(() => AuthModule),
    forwardRef(() => UserModule),
    forwardRef(() => PerformerModule),
    forwardRef(() => TeamModule)
  ],
  providers: [ActionTrackingService, AdminActionTrackingService],
  controllers: [ActionTrackingController, AdminActionTrackingController],
  exports: [ActionTrackingService]
})
export class ActionTrackingModule { }
