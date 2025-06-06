import { APIRequest } from './api-request';

export class ActionTrackingService extends APIRequest {
  create(payload: {
    actionObjectId: string,
    targetId?: string,
    type: 'signup' | 'subscribe' | 'subscribe-team',
    actionUrl: string,
    previousUrl?: string,
    inviteCode?: string;
  }) {
    return this.post('/action-tracking', payload);
  }
}

export const actionTrackingService = new ActionTrackingService();
