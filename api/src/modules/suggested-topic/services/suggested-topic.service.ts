import { Injectable, Inject } from '@nestjs/common';
import { Model, Types, SortOrder } from 'mongoose';
import { EntityNotFoundException, PageableData } from 'src/kernel';
import { SUGGESTED_TOPIC_PROVIDER } from '../providers';
import { SuggestedTopicModel } from '../models';
import { SuggestedTopicDto } from '../dtos';
import { TopicCriteria } from '../interfaces';
import { normalizeLevel } from '../utils';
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

  /**
   * Create a new suggested topic
   */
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

  /**
   * Update an existing suggested topic
   */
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

  /**
   * Delete a suggested topic
   */
  public async delete(id: string): Promise<boolean> {
    const topic = await this.suggestedTopicModel.findById(id);
    if (!topic) {
      throw new EntityNotFoundException();
    }
    await this.suggestedTopicModel.deleteOne({ _id: id });
    return true;
  }

  /**
   * Find a suggested topic by ID
   */
  public async findById(id: string): Promise<SuggestedTopicDto> {
    const topic = await this.suggestedTopicModel.findById(id).populate('sportsIds');
    if (!topic) {
      throw new EntityNotFoundException();
    }
    return this.mapToDto(topic);
  }

  /**
   * Search suggested topics with filters
   */
  public async search(query: SearchSuggestedTopicPayload): Promise<PageableData<SuggestedTopicDto>> {
    const filter = this.buildSearchFilter(query);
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

    return {
      data: data.map((topic) => this.mapToDto(topic)),
      total
    };
  }

  /**
   * Find all active topics
   */
  public async findActiveTopics(): Promise<SuggestedTopicModel[]> {
    return this.suggestedTopicModel.find({ active: true }).populate('sportsIds');
  }

  /**
   * Find active topics matching specific criteria (level, role, sport)
   */
  public async findTopicsByCriteria(criteria: TopicCriteria): Promise<SuggestedTopicModel[]> {
    const { level, role, sportSlug } = criteria;
    const normalizedLevel = normalizeLevel(level);

    const query = this.buildCriteriaQuery(normalizedLevel, role);
    const topics = await this.suggestedTopicModel.find(query).populate('sportsIds');

    // Filter by sport in memory (after population)
    if (sportSlug) {
      return this.filterBySport(topics, sportSlug);
    }

    return topics;
  }

  /**
   * Build search filter from query params
   */
  private buildSearchFilter(query: SearchSuggestedTopicPayload): Record<string, any> {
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

    return filter;
  }

  /**
   * Build MongoDB query for criteria-based search
   */
  private buildCriteriaQuery(normalizedLevel: string, role: 'athlete' | 'coach'): Record<string, any> {
    const levelCondition = {
      $or: [
        { level: 'any' },
        { level: normalizedLevel }
      ]
    };

    const roleCondition = {
      $or: [
        { role: 'any' },
        { role }
      ]
    };

    return {
      active: true,
      $and: [levelCondition, roleCondition]
    };
  }

  /**
   * Filter topics by sport slug
   */
  private filterBySport(topics: SuggestedTopicModel[], sportSlug: string): SuggestedTopicModel[] {
    return topics.filter((topic) => {
      // If topic has no sportsIds restriction, it matches all sports
      if (!topic.sportsIds?.length) {
        return true;
      }

      // Check if sportSlug matches any of the topic's sports
      return (topic.sportsIds as any[]).some((s) => {
        const slug = s.slug || s;
        return slug === sportSlug;
      });
    });
  }

  /**
   * Map model to DTO with populated sports
   */
  private mapToDto(topic: SuggestedTopicModel): SuggestedTopicDto {
    const dto = new SuggestedTopicDto(topic);
    const populatedSports = topic.sportsIds as any[];
    dto.sports = populatedSports;
    dto.sportsIds = populatedSports.map((s) => s._id?.toString() || s.toString());
    return dto;
  }
}
