import { Injectable } from '@nestjs/common';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { QueueEventService } from 'src/kernel';
import { EVENT } from 'src/kernel/constants';
import { LEAD_FORM_CREATE_CHANNEL } from 'src/modules/leads/constants';
import { LeadFormDto } from '../dtos';
import { LeadFormCreatePayload } from '../payloads';
import { LeadForm } from '../schemas';

@Injectable()
export class LeadFormService {
  constructor(
    @InjectModel(LeadForm.name) private leadFormModel: Model<LeadForm>,
    private readonly queueEventService: QueueEventService
  ) { }

  public async create(payload: LeadFormCreatePayload): Promise<LeadFormDto> {
    const leadForm = await this.leadFormModel.create({
      ...payload,
      createdAt: new Date(),
      updatedAt: new Date()
    });

    // Fire event without blocking the HTTP response
    this.queueEventService.publish(
      LEAD_FORM_CREATE_CHANNEL,
      {
        channel: LEAD_FORM_CREATE_CHANNEL,
        eventName: EVENT.CREATED,
        data: leadForm
      }
    ).catch((err) => {
      // eslint-disable-next-line no-console
      console.error('Failed to publish lead form event:', err.message);
    });

    return new LeadFormDto(leadForm);
  }
}
