import { APIRequest } from './api-request';

export class HubPageService extends APIRequest {
  findBySlug(slug: string, headers?: any) {
    return this.get(`/hub-page/${slug}/view`, headers);
  }
}

export const hubPageService = new HubPageService();
