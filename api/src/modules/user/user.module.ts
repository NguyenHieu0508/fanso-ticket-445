import { Module, forwardRef } from '@nestjs/common';
import { MongoDBModule } from 'src/kernel';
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
    MongoDBModule,
    forwardRef(() => AuthModule),
    forwardRef(() => PerformerModule),
    forwardRef(() => FileModule),
    forwardRef(() => BlockModule),
    forwardRef(() => SubscriptionModule),
    forwardRef(() => FollowModule)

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
