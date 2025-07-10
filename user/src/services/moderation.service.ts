import { APIRequest } from './api-request';

export class ModerationService extends APIRequest {
  updateTeamFeedStatus(feedId: string, payload: { status: string, notes: string; }) {
    return this.put(`/moderation/team/feed/${feedId}`, payload);
  }
}

export const moderationService = new ModerationService();
