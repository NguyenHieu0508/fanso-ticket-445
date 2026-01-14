import { Injectable, Inject } from '@nestjs/common';
import { Model, Types } from 'mongoose';
import { SUGGESTED_TOPIC_VIEW_PROVIDER } from '../providers';
import { SuggestedTopicViewModel } from '../models';

@Injectable()
export class SuggestedTopicViewService {
  constructor(
    @Inject(SUGGESTED_TOPIC_VIEW_PROVIDER)
    private readonly viewModel: Model<SuggestedTopicViewModel>
  ) { }

  public async recordView(topicId: string | Types.ObjectId, performerId: string | Types.ObjectId): Promise<void> {
    await this.viewModel.create({
      topicId: new Types.ObjectId(topicId.toString()),
      performerId: new Types.ObjectId(performerId.toString()),
      viewedAt: new Date(),
      createdAt: new Date()
    });
  }

  public async getViewedTopicIds(performerId: string | Types.ObjectId, since?: Date): Promise<Types.ObjectId[]> {
    const filter: any = {
      performerId: new Types.ObjectId(performerId.toString())
    };

    if (since) {
      filter.viewedAt = { $gte: since };
    }

    const views = await this.viewModel.find(filter).select('topicId');
    return views.map((v) => v.topicId);
  }

  public async hasViewedTopic(
    topicId: string | Types.ObjectId,
    performerId: string | Types.ObjectId,
    since?: Date
  ): Promise<boolean> {
    const filter: any = {
      topicId: new Types.ObjectId(topicId.toString()),
      performerId: new Types.ObjectId(performerId.toString())
    };

    if (since) {
      filter.viewedAt = { $gte: since };
    }

    const count = await this.viewModel.countDocuments(filter);
    return count > 0;
  }

  public async getLastViewedAt(
    topicId: string | Types.ObjectId,
    performerId: string | Types.ObjectId
  ): Promise<Date | null> {
    const view = await this.viewModel
      .findOne({
        topicId: new Types.ObjectId(topicId.toString()),
        performerId: new Types.ObjectId(performerId.toString())
      })
      .sort({ viewedAt: -1 });

    return view?.viewedAt || null;
  }

  /**
   * Find which topic (from a list) was viewed since a given date.
   * Returns the topicId if found, null otherwise.
   */
  public async getTopicViewedSince(
    topicIds: (string | Types.ObjectId)[],
    performerId: string,
    since: Date
  ): Promise<Types.ObjectId | null> {
    const view = await this.viewModel.findOne({
      topicId: { $in: topicIds.map((id) => new Types.ObjectId(id.toString())) },
      performerId: new Types.ObjectId(performerId),
      viewedAt: { $gte: since }
    }).sort({ viewedAt: -1 });

    return view?.topicId || null;
  }
}
