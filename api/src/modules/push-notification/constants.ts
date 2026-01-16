// Push Notification Event Constants

export const PUSH_NOTIFICATION_CHANNEL = 'PUSH_NOTIFICATION_CHANNEL';

export const PUSH_NOTIFICATION_EVENT = {
  SEND: 'PUSH_NOTIFICATION_SEND',
  SEND_MULTIPLE: 'PUSH_NOTIFICATION_SEND_MULTIPLE'
};

export interface PushNotificationPayload {
  title: string;
  body: string;
  imageUrl?: string;
  data?: Record<string, string>;
  link?: string;
}

export interface SendPushNotificationEvent {
  userId: string;
  payload: PushNotificationPayload;
}

export interface SendMultiplePushNotificationEvent {
  userIds: string[];
  payload: PushNotificationPayload;
}

// Setting keys matching migration file
export const FIREBASE_SETTING_KEYS = {
  FIREBASE_PROJECT_ID: 'firebaseProjectId',
  FIREBASE_CLIENT_EMAIL: 'firebaseClientEmail',
  FIREBASE_PRIVATE_KEY: 'firebasePrivateKey',
  FIREBASE_VAPID_KEY: 'firebaseVapidKey',
  PUSH_NOTIFICATION_ENABLED: 'pushNotificationEnabled'
};
