import { APIRequest } from './api-request';

export class ActionTrackingService extends APIRequest {
  searchEndpoint() {
    return '/admin/action-tracking';
  }
}

export const actionTrackingService = new ActionTrackingService();
