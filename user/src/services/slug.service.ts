import { APIRequest } from './api-request';

class SlugService extends APIRequest {
  async isAlias(slug: string) {
    return this.get(`/slug?slug=${slug}`);
  }

  async isCollege(college: string) {
    return this.get(`/slug/check-college/${college}`);
  }

  async isState(state: string) {
    return this.get(`/slug/check-state/${state}`);
  }

  async isSport(sport: string) {
    return this.get(`/slug/check-sport/${sport}`);
  }
}

export const slugService = new SlugService();
