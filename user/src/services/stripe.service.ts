import { APIRequest } from './api-request';

export class StripeService extends APIRequest {
  connectStripeAccount(businessType : string, payload?: any) {
    return this.post(`/stripe/accounts/${businessType}`, payload);
  }

  reconnectStripeAccount(businessType : string, payload?: any) {
    return this.post(`/stripe/accounts/reconnect/${businessType}`, payload);
  }

  getStripeSession(payload: any) {
    return this.post('/stripe/session', payload);
  }

  retrieveStripeAccount(query?: { [key :string]: any}) {
    return this.get(this.buildUrl('/stripe/accounts/me', query));
  }

  loginLink(query?: { [key :string]: any}) {
    return this.get(this.buildUrl('/stripe/accounts/me/login-link', query));
  }

  getStripePublicKey() {
    return this.get('/stripe/public-key');
  }

  getVerificationSession() {
    return this.get('/stripe/verification-session');
  }

  createStripeCheckoutSession(payload?: any) {
    return this.post('/stripe/checkout-session/create', payload);
  }

  createStripeTeamCheckoutSession(payload?: any) {
    return this.post('/stripe/team/checkout-session/create', payload);
  }
}

export const stripeService = new StripeService();
