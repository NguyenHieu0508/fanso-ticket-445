import { APIRequest } from './api-request';

export class StripeService extends APIRequest {
  connectStripeAccount() {
    return this.post('/stripe/accounts');
  }

  reconnectStripeAccount() {
    return this.post('/stripe/accounts/reconnect');
  }

  getStripeSession(payload: any) {
    return this.post('/stripe/session', payload);
  }

  retrieveStripeAccount() {
    return this.get('/stripe/accounts/me');
  }

  loginLink() {
    return this.get('/stripe/accounts/me/login-link');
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
}

export const stripeService = new StripeService();
