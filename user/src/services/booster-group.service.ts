import { APIRequest } from './api-request';

export class BoosterGroupService extends APIRequest {
  findByPerformer(headers?: { [key: string]: string; }) {
    return this.get('/booster-group/performer/view', headers);
  }

  addBoosters(payload: any) {
    return this.post('/booster-group/performer/add-more', payload);
  }

  respondJoin(payload: any) {
    return this.post('/booster-group/join-dm/response', payload);
  }

  visitedProfilePage(username: string) {
    return this.get(`/booster-group/visited/${username}`);
  }
}

export const boosterGroupService = new BoosterGroupService();
