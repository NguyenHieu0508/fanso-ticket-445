import { Injectable } from '@nestjs/common';
import { QueueEventService } from 'src/kernel';
import { EVENT } from 'src/kernel/constants';
import { toObjectId } from 'src/kernel/helpers/string.helper';
import { QueueEvent } from 'src/kernel/infras/queue/constants';
import { FeedDto } from 'src/modules/feed/dtos';
import { MODERATION_FEED_CHANNEL } from 'src/modules/moderation/constants';
import { ModerationService } from 'src/modules/moderation/services';
import { TeamService } from 'src/modules/team/services';

const MODERATION_CHANNEL = 'MODERATION_CHANNEL';

@Injectable()
export class ModerationListener {
  constructor(
    private readonly queueEventService: QueueEventService,
    private readonly moderationService: ModerationService,
    private readonly teamService: TeamService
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
    const { performer, payload, user } = event.data;
    const feedData: FeedDto = event.data.feed;
    if (!feedData._id || !performer._id || !user._id) return;
    const payloadFileIds = [...payload.fileIds, payload.teaserId, payload.thumbnailId].filter(Boolean);
    const objectId = toObjectId(feedData._id);
    const moderation = await this.moderationService.findOne({ objectId });

    if (!moderation) {
      await this.moderationService.create({
        objectId, objectType: 'feed', sourceId: toObjectId(performer._id)
      }, user, payload.text, !!payloadFileIds.length);
    } else if (payload.text !== feedData.text) {
      // If update feed and text change, then moderation text again
      const { status, textMetadata } = await this.moderationService.getModerationText(payload.text);
      let _status = status;

      const isModerateManually = performer ? !!(await this.teamService.findOne({
        _id: { $in: [...performer.teamIds, ...performer.teamManageIds] },
        manualModerationAllPosts: true
      })) : false;
      if (isModerateManually) {
        _status = 'pending';
      }
      // If it was created by admin or staff, the status will always be "approved"
      const isAdmin = user?.roles?.some((r: string) => r === 'admin' || r === 'sub-admin');
      const relevantTeamIds = [...(performer?.teamIds || []), ...(performer?.teamManageIds || [])];
      const isStaff = relevantTeamIds.length
        ? await this.teamService.checkStaffExistInTeams(toObjectId(user._id), relevantTeamIds)
        : false;
      if (isAdmin || isStaff) {
        _status = 'approved';
      }

      await this.moderationService.updateOne(
        { _id: moderation._id },
        {
          $set: {
            status: _status,
            'metadata.text': textMetadata,
            updatedAt: new Date()
          }
        }
      );
    }
    // Get it back because creating a new moderation
    const _moderation = await this.moderationService.findOne({ objectId });
    payloadFileIds.length && await this.moderationService.autoModerationFiles(user, payloadFileIds, performer, _moderation._id);
  }
}
