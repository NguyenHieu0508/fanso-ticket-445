import { forwardRef, Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from 'src/modules/auth/auth.module';
import { LeadFormListener } from 'src/modules/leads/listeners';
import {
  LeadForm, LeadFormSchema, LeadEvent, LeadEventSchema
} from './schemas';
import {
  AdminLeadEventService, AdminLeadFormService, LeadEventService, LeadFormService
} from './services';
import {
  AdminLeadFormController, AdminLeadEventController, LeadFormController, LeadEventController
} from './controllers';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: LeadForm.name,
        schema: LeadFormSchema
      },
      {
        name: LeadEvent.name,
        schema: LeadEventSchema
      }
    ]),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 10 }]),
    forwardRef(() => AuthModule)
  ],
  providers: [
    LeadFormService, AdminLeadFormService, AdminLeadEventService, LeadEventService, LeadFormListener
  ],
  controllers: [
    LeadFormController, AdminLeadFormController, AdminLeadEventController, LeadEventController
  ],
  exports: []
})
export class LeadModule { }
