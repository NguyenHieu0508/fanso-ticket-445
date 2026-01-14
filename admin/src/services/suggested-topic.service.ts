import { APIRequest } from './api-request';

export class SuggestedTopicService extends APIRequest {
  create(payload: any) {
    return this.post('/admin/suggested-topics', payload);
  }

  update(id: string, payload: any) {
    return this.put(`/admin/suggested-topics/${id}`, payload);
  }

  search(query?: { [key: string]: any }) {
    return this.get(this.buildUrl('/admin/suggested-topics/search', query));
  }

  findById(id: string) {
    return this.get(`/admin/suggested-topics/${id}`);
  }

  delete(id: string) {
    return this.del(`/admin/suggested-topics/${id}`);
  }

  getSportsList(payload?: { gender?: string; sport?: string; limit?: number; offset?: number }) {
    return this.get(this.buildUrl('/performers/sports/list', payload));
  }
}

export const suggestedTopicService = new SuggestedTopicService();
