import { APIRequest } from './api-request';

export class HubPageService extends APIRequest {
  searchEndpoint() {
    return '/admin/hub-page';
  }

  create(payload: any) {
    return this.post('/admin/hub-page', payload);
  }

  findById(id: string, headers?: any) {
    return this.get(`/admin/hub-page/${id}/view`, headers);
  }

  update(id: string, payload: any) {
    return this.put(`/admin/hub-page/${id}`, payload);
  }

  delete(id: string) {
    return this.del(`/admin/hub-page/${id}`);
  }
}

export const hubPageService = new HubPageService();
