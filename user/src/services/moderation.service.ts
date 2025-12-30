import { APIRequest } from './api-request';

export class ModerationService extends APIRequest {
  updateTeamFeedStatus(feedId: string, payload: { status: string, notes: string; }) {
    return this.put(`/moderation/team/feed/${feedId}`, payload);
  }

  updateTeamCommentStatus(commentId: string, payload: { status: string, notes: string; }) {
    return this.put(`/moderation/team/comment/${commentId}`, payload);
  }
}

export const moderationService = new ModerationService();
