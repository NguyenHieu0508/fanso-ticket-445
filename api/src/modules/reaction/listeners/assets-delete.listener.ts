import { Inject, Injectable } from '@nestjs/common';
import { Model } from 'mongoose';
import { QueueEventService } from 'src/kernel';
import { EVENT } from 'src/kernel/constants';
import { QueueEvent } from 'src/kernel/infras/queue/constants';
import { COMMENT_CHANNEL } from 'src/modules/comment/contants';
import { DELETED_ASSETS_CHANNEL } from 'src/modules/performer-assets/constants';
import { ReactionModel } from '../models/reaction.model';
import { REACT_MODEL_PROVIDER } from '../providers/reaction.provider';

const DELETE_ASSETS_REACTION_TOPIC = 'DELETE_ASSETS_REACTION_TOPIC';
const DELETE_COMMENT_REACTION_TOPIC = 'DELETE_COMMENT_REACTION_TOPIC';

@Injectable()
export class DeleteAssetsListener {
  constructor(
    private readonly queueEventService: QueueEventService,
    @Inject(REACT_MODEL_PROVIDER)
    private readonly reactionModel: Model<ReactionModel>
  ) {
    this.queueEventService.subscribe(
      DELETED_ASSETS_CHANNEL,
      DELETE_ASSETS_REACTION_TOPIC,
      this.handleDeleteData.bind(this)
    );
    this.queueEventService.subscribe(
      COMMENT_CHANNEL,
      DELETE_COMMENT_REACTION_TOPIC,
      this.handleDeleteData.bind(this)
    );
  }

  private async handleDeleteData({ data: event }: QueueEvent<Record<string, any>>): Promise<void> {
    if (event.eventName !== EVENT.DELETED) return;
    const { _id } = event.data;
    await this.reactionModel.deleteMany({
      objectId: _id
    });
  }
}
