import { APIRequest } from './api-request';

export class StripeService extends APIRequest {
  connectStripeAccount() {
    return this.post('/stripe/accounts');
  }

  retrieveStripeAccount() {
    return this.get('/stripe/accounts/me');
  }

  loginLink() {
    return this.get('/stripe/accounts/me/login-link');
  }
}

export const stripeService = new StripeService();
