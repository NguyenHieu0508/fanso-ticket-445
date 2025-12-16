import { APIRequest } from './api-request';

class SubscriptionService extends APIRequest {
  search(query?: { [key: string]: any }) {
    return this.get(this.buildUrl('/subscriptions/performer/search', query));
  }

  performerSearchUrl() {
    return '/subscriptions/performer/search';
  }

  userSearch(query?: { [key: string]: any }) {
    return this.get(this.buildUrl('/subscriptions/user/search', query));
  }

  cancelSubscription(id: string, gateway: string) {
    return this.post(`/payment/${gateway}/cancel-subscription/${id}`);
  }

  getTeamSupporters(teamId: string, query?: { [key: string]: any }) {
    return this.get(this.buildUrl(`/team/${teamId}/supporters`, query));
  }

  getPerformerSupporters(username: string, query?: { [key: string]: any }) {
    return this.get(this.buildUrl(`/performers/${username}/supporters`, query));
  }
}
export const subscriptionService = new SubscriptionService();
