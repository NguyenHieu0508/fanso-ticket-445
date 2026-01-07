import { APIRequest } from './api-request';

export class ProxyService extends APIRequest {
  searchEndpoint() {
    return '/admin/proxy';
  }

  create(payload: any) {
    return this.post('/admin/proxy', payload);
  }

  findById(id: string, headers?: any) {
    return this.get(`/admin/proxy/${id}/view`, headers);
  }

  update(id: string, payload: any) {
    return this.put(`/admin/proxy/${id}`, payload);
  }

  delete(id: string) {
    return this.del(`/admin/proxy/${id}`);
  }
}

export const proxyService = new ProxyService();
