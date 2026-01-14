import { APIRequest } from './api-request';

export class SuggestedTopicService extends APIRequest {
  getTodayTopic() {
    return this.get('/suggested-topics/today');
  }
}

export const suggestedTopicService = new SuggestedTopicService();
