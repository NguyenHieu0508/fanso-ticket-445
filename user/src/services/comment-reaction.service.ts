import { APIRequest } from './api-request';

export class CommentReactionService extends APIRequest {
  search() {
    return this.get('/comment-reaction');
  }
}

export const commentReactionService = new CommentReactionService();
