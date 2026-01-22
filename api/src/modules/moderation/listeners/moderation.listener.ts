import { Injectable } from '@nestjs/common';
import { QueueEventService } from 'src/kernel';
import { EVENT } from 'src/kernel/constants';
import { toObjectId } from 'src/kernel/helpers/string.helper';
import { QueueEvent } from 'src/kernel/infras/queue/constants';
import { FeedService } from 'src/modules/feed/services';
import { FileService } from 'src/modules/file/services';
import { UPDATE_MODERATION_STATUS_AFTER_CREATE_FEED_CHANNEL, UPDATE_MODERATION_STATUS_CHANNEL } from 'src/modules/moderation/constants';
import { ModerationService } from 'src/modules/moderation/services';
import { TeamService } from 'src/modules/team/services';

const MODERATION_CHANNEL = 'MODERATION_CHANNEL';
const MODERATION_STATUS_AFTER_CREATE_FEED = 'MODERATION_STATUS_AFTER_CREATE_FEED';

@Injectable()
export class ModerationListener {
  constructor(
    private readonly queueEventService: QueueEventService,
    private readonly moderationService: ModerationService,
    private readonly teamService: TeamService,
    private readonly feedService: FeedService,
    private readonly fileService: FileService
  ) {
    this.queueEventService.subscribe(
      UPDATE_MODERATION_STATUS_CHANNEL,
      MODERATION_CHANNEL,
      this.handleModeration.bind(this)
    );
    this.queueEventService.subscribe(
      UPDATE_MODERATION_STATUS_AFTER_CREATE_FEED_CHANNEL,
      MODERATION_STATUS_AFTER_CREATE_FEED,
      this.handleModerationAfterCreateFeed.bind(this)
    );
  }

  public async handleModeration({ data: event }: QueueEvent<Record<string, any>>) {
    if (![EVENT.UPDATED].includes(event.eventName)) {
      return;
    }
    const { file, performer } = event.data;
    if (!file._id || !performer._id) return;
    // Update moderation status for photo feed
    if (file.type === 'feed-photo') {
      const feed = await this.feedService.findOneByQuery({ fileIds: file._id });
      if (feed) {
        const moderation = await this.moderationService.findOne({ objectId: feed._id });

        const isModerateManually = !!(await this.teamService.findOne({
          _id: { $in: [...performer.teamIds, ...performer.teamManageIds] },
          manualModerationAllPosts: true
        }));

        const isHaveRejected = moderation?.metadata?.files?.find((f) => f.summary.action === 'reject');
        let status = 'pending';
        if (file.moderation.summary.action === 'reject' || !!isHaveRejected) {
          status = 'rejected';
        } else {
          status = (moderation?.textStatus as string || 'approved');
        }
        if (isModerateManually) {
          status = 'pending';
        }
        await this.moderationService.updateOne(
          { _id: moderation._id },
          {
            status,
            $push: { 'metadata.files': { ...file.moderation, fileId: toObjectId(file._id) } },
            updatedAt: Date.now()
          }
        );
      }
    }
  }

  public async handleModerationAfterCreateFeed({ data: event }: QueueEvent<Record<string, any>>) {
    if (![EVENT.UPDATED].includes(event.eventName)) {
      return;
    }
    const { fileIds, performer } = event.data;
    await fileIds.reduce(async (cb, fileId) => {
      await cb;
      const file = await this.fileService.findById(fileId);
      if (!file._id || !performer._id) return;
      // Update moderation status for photo feed
      if (file.type === 'feed-photo') {
        const feed = await this.feedService.findOneByQuery({ fileIds: file._id });
        if (feed) {
          const moderation = await this.moderationService.findOne({ objectId: feed._id });

          const isModerateManually = !!(await this.teamService.findOne({
            _id: { $in: [...performer.teamIds, ...performer.teamManageIds] },
            manualModerationAllPosts: true
          }));

          const isHaveRejected = moderation?.metadata?.files?.find((f) => f.summary.action === 'reject');
          let status = 'pending';
          if (file.moderation.summary.action === 'reject' || !!isHaveRejected) {
            status = 'rejected';
          } else {
            status = (moderation?.textStatus as string || 'approved');
          }
          if (isModerateManually) {
            status = 'pending';
          }
          await this.moderationService.updateOne(
            { _id: moderation._id },
            {
              status,
              $push: { 'metadata.files': { ...file.moderation, fileId: toObjectId(file._id) } },
              updatedAt: Date.now()
            }
          );
        }
      }
    }, Promise.resolve());
  }
}
