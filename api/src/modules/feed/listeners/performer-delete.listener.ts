import { Inject, Injectable } from '@nestjs/common';
import { Model } from 'mongoose';
import { QueueEventService } from 'src/kernel';
import { EVENT, STATUS } from 'src/kernel/constants';
import { QueueEvent } from 'src/kernel/infras/queue/constants';
import { DELETE_PERFORMER_CHANNEL } from 'src/modules/performer/constants';
import { PerformerDto } from 'src/modules/performer/dtos';
import { PERFORMER_FEED_CHANNEL } from '../constants';
import { FeedModel } from '../models';
import { FEED_PROVIDER } from '../providers';

const DELETE_PERFORMER_FEED_TOPIC = 'DELETE_PERFORMER_FEED_TOPIC';

@Injectable()
export class DeletePerformerFeedListener {
  constructor(
    private readonly queueEventService: QueueEventService,
    @Inject(FEED_PROVIDER)
    private readonly feedModel: Model<FeedModel>
  ) {
    this.queueEventService.subscribe(
      DELETE_PERFORMER_CHANNEL,
      DELETE_PERFORMER_FEED_TOPIC,
      this.handleDeleteData.bind(this)
    );
  }

  private async handleDeleteData({ data: event }: QueueEvent<Record<string, any>>): Promise<void> {
    if (event.eventName !== EVENT.DELETED) return;
    const user = event.data as PerformerDto;
    const count = await this.feedModel.countDocuments({
      fromSourceId: user._id,
      status: STATUS.ACTIVE
    });
    count && await this.feedModel.updateMany({
      fromSourceId: user._id
    }, { status: STATUS.INACTIVE });
    count && await this.queueEventService.publish(
      PERFORMER_FEED_CHANNEL,
      {
        channel: PERFORMER_FEED_CHANNEL,
        eventName: EVENT.DELETED,
        data: { fromSourceId: user._id, count: -count }
      }
    );
  }
}
