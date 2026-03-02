import { APIRequest } from './api-request';

export class ModerationService extends APIRequest {
  searchEndpoint() {
    return '/admin/moderation';
  }

  adminUpdateStatus(moderationId: string, payload: { status: string, notes?: string; }) {
    return this.put(`/admin/moderation/${moderationId}`, payload);
  }
}

export const moderationService = new ModerationService();
