import { Module } from '@nestjs/common';
import { EmotiveService } from './services/emotive.service';
import { CustomerEngageListener } from './listeners/customer-engage-listenter';

@Module({
  providers: [CustomerEngageListener, EmotiveService],
  exports: [EmotiveService]
})
export class CustomerEngageModule { }
