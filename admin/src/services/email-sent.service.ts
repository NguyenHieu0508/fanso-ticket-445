import { APIRequest } from './api-request';

export class EmailSentService extends APIRequest {
  searchEndpoint() {
    return '/admin/mailer';
  }
}

export const emailSentService = new EmailSentService();
