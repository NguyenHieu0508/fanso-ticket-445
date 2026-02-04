import { APIRequest } from './api-request';

export class LeadService extends APIRequest {
  searchLeadFormEndpoint() {
    return '/admin/lead-form';
  }

  searchLeadEventEndpoint() {
    return '/admin/lead-event';
  }

  createLeadEvent(payload: any) {
    return this.post('/admin/lead-event', payload);
  }

  deleteLeadEvent(id: string) {
    return this.del(`/admin/lead-event/${id}`);
  }
}

export const leadService = new LeadService();
