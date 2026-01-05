import { APIRequest } from './api-request';

export class CommentReactionService extends APIRequest {
  searchEndpoint() {
    return '/admin/comment-reaction';
  }

  create(payload: any) {
    return this.post('/admin/comment-reaction', payload);
  }

  findById(id: string, headers?: any) {
    return this.get(`/admin/comment-reaction/${id}/view`, headers);
  }

  update(id: string, payload: any) {
    return this.put(`/admin/comment-reaction/${id}`, payload);
  }

  delete(id: string) {
    return this.del(`/admin/comment-reaction/${id}`);
  }
}

export const commentReactionService = new CommentReactionService();
