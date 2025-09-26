import { Module, forwardRef } from '@nestjs/common';
import { EmotiveService } from './services/emotive.service';
import { CustomerEngageListener } from './listeners/customer-engage-listenter';
import { TeamModule } from '../team/team.module';

@Module({
  imports: [
    forwardRef(() => TeamModule)
  ],
  providers: [CustomerEngageListener, EmotiveService],
  exports: [EmotiveService]
})
export class CustomerEngageModule { }
