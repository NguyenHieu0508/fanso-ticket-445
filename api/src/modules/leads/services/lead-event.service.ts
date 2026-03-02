import { Injectable, NotFoundException } from '@nestjs/common';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { isObjectId } from 'src/kernel/helpers/string.helper';
import { LeadEventDto } from '../dtos';
import { LeadEvent } from '../schemas';

@Injectable()
export class LeadEventService {
  constructor(
    @InjectModel(LeadEvent.name) private leadEventModel: Model<LeadEvent>
  ) { }

  async findBySlug(slug: string): Promise<LeadEventDto> {
    const query = !isObjectId(slug) ? {
      slug: slug.trim()
    } : { _id: slug };
    const event = await this.leadEventModel.findOne(query).lean();
    if (!event) throw new NotFoundException('Event not found');

    return new LeadEventDto(event);
  }
}
