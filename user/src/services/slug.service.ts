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

  async getAliasBySlug(slug: string, headers?: { [key: string]: string; }) {
    return this.get(`/slug/alias/${slug}`, headers);
  }

  async checkAliasBySlug(slug: string, headers?: { [key: string]: string; }) {
    return this.get(`/slug/check-alias/${slug}`, headers);
  }

  async getEntityAlias(query: { [key: string]: any }) {
    return this.get(this.buildUrl('/slug/alias-entity', query));
  }

  async generateAliasService(payload: any) {
    return this.post('/slug/user/generate-alias', payload);
  }
}

export const slugService = new SlugService();
