import { Module, forwardRef } from '@nestjs/common';
import { MongoDBModule } from 'src/kernel';
import { MongooseModule } from '@nestjs/mongoose';
import { BoosterGroup, BoosterGroupSchema } from 'src/modules/booster-group/schemas';
import { BoosterGroupModule } from 'src/modules/booster-group/booster-group.module';
import { ActionTrackingModule } from 'src/modules/action-tracking/action-tracking.module';
import { userProviders, userInfoProviders } from './providers';
import {
  UserController,
  AvatarController,
  AdminUserController,
  AdminAvatarController
} from './controllers';
import { UserService, UserSearchService } from './services';
import { AuthModule } from '../auth/auth.module';
import { FileModule } from '../file/file.module';
import { UserConnectedListener, UserSubscriptionStatsListener } from './listeners';
import { PerformerModule } from '../performer/performer.module';
import { BlockModule } from '../block/block.module';
import { SubscriptionModule } from '../subscription/subscription.module';
import { FollowModule } from '../follow/follow.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: BoosterGroup.name,
        schema: BoosterGroupSchema
      }
    ]),
    MongoDBModule,
    forwardRef(() => AuthModule),
    forwardRef(() => PerformerModule),
    forwardRef(() => FileModule),
    forwardRef(() => BlockModule),
    forwardRef(() => SubscriptionModule),
    forwardRef(() => FollowModule),
    forwardRef(() => BoosterGroupModule),
    forwardRef(() => ActionTrackingModule)
  ],
  providers: [
    ...userProviders,
    ...userInfoProviders,
    UserService,
    UserSearchService,
    UserConnectedListener,
    UserSubscriptionStatsListener
  ],
  controllers: [
    UserController,
    AvatarController,
    AdminUserController,
    AdminAvatarController
  ],
  exports: [...userProviders, UserService, UserSearchService]
})
export class UserModule { }
