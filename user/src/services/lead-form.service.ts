import { APIRequest } from './api-request';

export class LeadFormService extends APIRequest {
  create(payload: any) {
    return this.post('/lead-form', payload);
  }
}

export const leadFormService = new LeadFormService();
