import { Injectable } from '@nestjs/common';
import { QueueEventService } from 'src/kernel';
import { EVENT } from 'src/kernel/constants';
import { toObjectId } from 'src/kernel/helpers/string.helper';
import { QueueEvent } from 'src/kernel/infras/queue/constants';
import { FeedDto } from 'src/modules/feed/dtos';
import { MODERATION_FEED_CHANNEL } from 'src/modules/moderation/constants';
import { ModerationService } from 'src/modules/moderation/services';

const MODERATION_CHANNEL = 'MODERATION_CHANNEL';

@Injectable()
export class ModerationListener {
  constructor(
    private readonly queueEventService: QueueEventService,
    private readonly moderationService: ModerationService
  ) {
    this.queueEventService.subscribe(
      MODERATION_FEED_CHANNEL,
      MODERATION_CHANNEL,
      this.handleModerationFeed.bind(this)
    );
  }

  public async handleModerationFeed({ data: event }: QueueEvent<Record<string, any>>) {
    if (![EVENT.UPDATED].includes(event.eventName)) {
      return;
    }
    const { performer, payload } = event.data;
    const feedData: FeedDto = event.data.feed;
    if (!feedData._id || !performer._id) return;
    const payloadFileIds = [...payload.fileIds, payload.teaserId, payload.thumbnailId].filter(Boolean);
    const objectId = toObjectId(feedData._id);
    const moderation = await this.moderationService.findOne({ objectId });

    if (!moderation) {
      await this.moderationService.create({
        objectId, objectType: 'feed', sourceId: toObjectId(performer._id)
      }, payload.text);
    } else {
      let _status = 'pending' as String;
      let _textMetadata = { status: _status };

      // If text change
      if (payload.text !== feedData.text) {
        const { status, textMetadata } = await this.moderationService.getModerationText(payload.text, payload.sourceId);
        _status = status;
        _textMetadata = textMetadata;
      } else {
        _status = moderation.status;
        _textMetadata = moderation.metadata.text;
      }

      await this.moderationService.updateOne(
        { _id: moderation._id },
        {
          $set: {
            status: _status,
            'metadata.text': _textMetadata
          }
        }
      );
    }
    // Get it back because creating a new moderation
    const _moderation = await this.moderationService.findOne({ objectId });
    payloadFileIds.length && await this.moderationService.autoModerationFiles(payloadFileIds, performer, _moderation._id);
  }
}
