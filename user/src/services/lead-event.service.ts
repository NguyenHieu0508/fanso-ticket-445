import { APIRequest } from './api-request';

export class LeadEventService extends APIRequest {
  getEventBySlug(slug: string) {
    return this.get(`/lead-event/${slug}`);
  }
}

export const leadEventService = new LeadEventService();
