import { APIRequest } from './api-request';

export class ModerationService extends APIRequest {
  searchEndpoint() {
    return '/admin/moderation';
  }

  adminUpdateStatus(feedId: string, payload: { status: string, notes: string; }) {
    return this.put(`/admin/moderation/feed/${feedId}`, payload);
  }
}

export const moderationService = new ModerationService();
