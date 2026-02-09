import {
  BadRequestException, HttpException, Injectable, NotFoundException
} from '@nestjs/common';
import { Model, Types } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { PageableData } from 'src/kernel';
import { LeadEventDto } from '../dtos';
import { LeadEvent } from '../schemas';
import { LeadEventCreatePayload, LeadEventSearchRequest } from '../payloads';

const ALLOWED_SORT_FIELDS = ['createdAt', 'updatedAt', 'name', 'slug'];

@Injectable()
export class AdminLeadEventService {
  constructor(
    @InjectModel(LeadEvent.name) private leadEventModel: Model<LeadEvent>
  ) { }

  public async search(
    req: LeadEventSearchRequest
  ): Promise<PageableData<LeadEventDto>> {
    const query = {} as any;

    let sort = {
      createdAt: -1
    } as any;

    if (req.sort && req.sortBy && ALLOWED_SORT_FIELDS.includes(req.sortBy)) {
      sort = {
        [req.sortBy]: req.sort
      };
    }
    const [data, total] = await Promise.all([
      this.leadEventModel
        .find(query)
        .sort(sort)
        .lean()
        .limit(req.limit)
        .skip(req.offset),
      this.leadEventModel.countDocuments(query)
    ]);

    return {
      data: data.map((d) => new LeadEventDto(d)),
      total
    };
  }

  public async create(payload: LeadEventCreatePayload): Promise<LeadEventDto> {
    if (!payload.slug || !payload.name) throw new BadRequestException();
    const existed = await this.leadEventModel.findOne({ slug: payload.slug });
    if (existed) throw new HttpException('Slug already existed!', 409);

    const event = await this.leadEventModel.create({
      ...payload,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    return new LeadEventDto(event);
  }

  public async deleteById(id: string | Types.ObjectId) {
    const resp = await this.leadEventModel.findByIdAndDelete(id);
    if (!resp) throw new NotFoundException();
    return true;
  }
}
