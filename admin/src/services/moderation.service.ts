import { APIRequest } from './api-request';

export class ModerationService extends APIRequest {
  searchEndpoint() {
    return '/admin/moderation';
  }
}

export const moderationService = new ModerationService();
