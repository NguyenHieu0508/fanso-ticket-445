import { APIRequest } from './api-request';

class PushNotificationService extends APIRequest {
  /**
   * Register FCM token for push notifications
   */
  registerToken(token: string, platform: 'web' | 'ios-pwa' | 'android' = 'web') {
    return this.post('/push-notification/register', { token, platform });
  }

  /**
   * Delete/unregister FCM token (e.g. on logout)
   */
  deleteToken(token: string) {
    return this.post('/push-notification/delete', { token });
  }
}

export const pushNotificationService = new PushNotificationService();
