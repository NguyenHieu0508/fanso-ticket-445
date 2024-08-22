import { APIRequest } from './api-request';

class FollowService extends APIRequest {
  create(id: string, type : string) {
    return this.post(`/follows/${id}/${type}`);
  }

  delete(id: string, type : string) {
    return this.del(`/follows/${id}/${type}`);
  }

  getFollowers(req) {
    return this.get(this.buildUrl('/follows/followers', req));
  }

  getFollowing(req) {
    return this.get(this.buildUrl('/follows/following', req));
  }
}

export const followService = new FollowService();
