import { Module, forwardRef } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from '../auth/auth.module';
import { UserModule } from '../user/user.module';
import { FileModule } from '../file/file.module';
import { PaymentModule } from '../payment/payment.module';
import { SubscriptionModule } from '../subscription/subscription.module';

import { PerformerModule } from '../performer/performer.module';

import { TeamService, TeamSearchService } from './services';
import { AdminTeamController } from './controllers/admin.team.controller';
import { TeamController } from './controllers/team.controller';
import {
  Team, TeamRole, TeamRoleSchema, TeamSchema
} from './schemas';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Team.name,
        schema: TeamSchema
      },
      {
        name: TeamRole.name,
        schema: TeamRoleSchema
      }
    ]),
    forwardRef(() => UserModule),
    forwardRef(() => AuthModule),
    forwardRef(() => FileModule),
    forwardRef(() => PerformerModule),
    forwardRef(() => PaymentModule),
    forwardRef(() => SubscriptionModule)
  ],
  providers: [TeamService, TeamSearchService],
  controllers: [AdminTeamController, TeamController],
  exports: [TeamService, TeamSearchService]
})
export class TeamModule { }
