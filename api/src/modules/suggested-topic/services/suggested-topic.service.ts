import { Injectable, Inject } from '@nestjs/common';
import { Model, Types, SortOrder } from 'mongoose';
import { EntityNotFoundException, PageableData } from 'src/kernel';
import { SUGGESTED_TOPIC_PROVIDER } from '../providers';
import { SuggestedTopicModel } from '../models';
import { SuggestedTopicDto } from '../dtos';
import {
  CreateSuggestedTopicPayload,
  UpdateSuggestedTopicPayload,
  SearchSuggestedTopicPayload
} from '../payloads';

@Injectable()
export class SuggestedTopicService {
  constructor(
    @Inject(SUGGESTED_TOPIC_PROVIDER)
    private readonly suggestedTopicModel: Model<SuggestedTopicModel>
  ) { }

  public async create(payload: CreateSuggestedTopicPayload): Promise<SuggestedTopicDto> {
    const data = {
      ...payload,
      sportsIds: payload.sportsIds?.map((id) => new Types.ObjectId(id)) || [],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    const topic = await this.suggestedTopicModel.create(data);
    return new SuggestedTopicDto(topic);
  }

  public async update(id: string, payload: UpdateSuggestedTopicPayload): Promise<SuggestedTopicDto> {
    const topic = await this.suggestedTopicModel.findById(id);
    if (!topic) {
      throw new EntityNotFoundException();
    }

    const updateData: any = {
      ...payload,
      updatedAt: new Date()
    };

    if (payload.sportsIds) {
      updateData.sportsIds = payload.sportsIds.map((sportId) => new Types.ObjectId(sportId));
    }

    await this.suggestedTopicModel.updateOne({ _id: id }, updateData);
    const updated = await this.suggestedTopicModel.findById(id);
    return new SuggestedTopicDto(updated);
  }

  public async delete(id: string): Promise<boolean> {
    const topic = await this.suggestedTopicModel.findById(id);
    if (!topic) {
      throw new EntityNotFoundException();
    }
    await this.suggestedTopicModel.deleteOne({ _id: id });
    return true;
  }

  public async findById(id: string): Promise<SuggestedTopicDto> {
    const topic = await this.suggestedTopicModel.findById(id).populate('sportsIds');
    if (!topic) {
      throw new EntityNotFoundException();
    }
    const dto = new SuggestedTopicDto(topic);
    // After population, sportsIds contains full sport objects
    // Extract the populated sports and restore sportsIds as string array
    const populatedSports = topic.sportsIds as any[];
    dto.sports = populatedSports;
    dto.sportsIds = populatedSports.map((s) => s._id?.toString() || s.toString());
    return dto;
  }

  public async search(query: SearchSuggestedTopicPayload): Promise<PageableData<SuggestedTopicDto>> {
    const filter: any = {};

    if (query.q) {
      filter.prompt = { $regex: query.q, $options: 'i' };
    }

    if (query.level) {
      filter.level = query.level;
    }

    if (query.role) {
      filter.role = query.role;
    }

    if (typeof query.active === 'boolean') {
      filter.active = query.active;
    }

    const sort: { [key: string]: SortOrder } = {
      [query.sortBy || 'createdAt']: (query.sort || -1) as SortOrder
    };

    const [data, total] = await Promise.all([
      this.suggestedTopicModel
        .find(filter)
        .populate('sportsIds')
        .sort(sort)
        .limit(query.limit || 10)
        .skip(query.offset || 0),
      this.suggestedTopicModel.countDocuments(filter)
    ]);

    const topics = data.map((topic) => {
      const dto = new SuggestedTopicDto(topic);
      const populatedSports = topic.sportsIds as any[];
      dto.sports = populatedSports;
      dto.sportsIds = populatedSports.map((s) => s._id?.toString() || s.toString());
      return dto;
    });

    return {
      data: topics,
      total
    };
  }

  public async findActiveTopics(): Promise<SuggestedTopicModel[]> {
    return this.suggestedTopicModel.find({ active: true }).populate('sportsIds');
  }
}
