import { initializeApp, getApps, FirebaseApp } from 'firebase/app';
import {
  getMessaging, getToken, onMessage, Messaging
} from 'firebase/messaging';

let firebaseApp: FirebaseApp | null = null;
let messaging: Messaging | null = null;
let storedConfig: FirebaseConfig | null = null;

interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  messagingSenderId: string;
  appId: string;
  vapidKey: string;
}

/**
 * Initialize Firebase with config from settings
 */
export function initializeFirebase(config: FirebaseConfig): FirebaseApp | null {
  if (typeof window === 'undefined') return null;

  if (!config.apiKey || !config.projectId) {
    console.warn('Firebase config not provided');
    return null;
  }

  if (getApps().length > 0) {
    [firebaseApp] = getApps();
    return firebaseApp;
  }

  try {
    firebaseApp = initializeApp({
      apiKey: config.apiKey,
      authDomain: config.authDomain,
      projectId: config.projectId,
      messagingSenderId: config.messagingSenderId,
      appId: config.appId
    });

    // Store config for service worker registration
    storedConfig = config;

    return firebaseApp;
  } catch (error) {
    console.error('Failed to initialize Firebase:', error);
    return null;
  }
}

/**
 * Get Firebase Messaging instance
 */
export function getFirebaseMessaging(): Messaging | null {
  if (typeof window === 'undefined') return null;
  if (!firebaseApp) return null;

  if (!messaging) {
    try {
      messaging = getMessaging(firebaseApp);
    } catch (error) {
      console.error('Failed to get Firebase Messaging:', error);
      return null;
    }
  }

  return messaging;
}

/**
 * Request notification permission and get FCM token
 */
export async function requestNotificationPermission(vapidKey: string): Promise<string | null> {
  if (typeof window === 'undefined') return null;

  try {
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      console.log('Notification permission denied');
      return null;
    }

    const fcmMessaging = getFirebaseMessaging();
    if (!fcmMessaging) {
      console.error('Firebase Messaging not initialized');
      return null;
    }

    // Register service worker with config params
    if (!storedConfig) {
      console.error('Firebase config not stored');
      return null;
    }

    const swParams = new URLSearchParams({
      apiKey: storedConfig.apiKey,
      authDomain: storedConfig.authDomain || '',
      projectId: storedConfig.projectId,
      messagingSenderId: storedConfig.messagingSenderId || '',
      appId: storedConfig.appId || ''
    });

    const registration = await navigator.serviceWorker.register(
      `/firebase-messaging-sw.js?${swParams.toString()}`
    );

    const token = await getToken(fcmMessaging, {
      vapidKey,
      serviceWorkerRegistration: registration
    });

    return token;
  } catch (error) {
    console.error('Failed to get FCM token:', error);
    return null;
  }
}

/**
 * Listen for foreground messages
 */
export function onForegroundMessage(callback: (payload: any) => void): (() => void) | null {
  const fcmMessaging = getFirebaseMessaging();
  if (!fcmMessaging) return null;

  return onMessage(fcmMessaging, (payload) => {
    console.log('Foreground message received:', payload);
    callback(payload);
  });
}

/**
 * Check if push notifications are supported
 */
export function isPushNotificationSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return 'Notification' in window && 'serviceWorker' in navigator && 'PushManager' in window;
}

/**
 * Check if running as PWA on iOS
 */
export function isIOSPWA(): boolean {
  if (typeof window === 'undefined') return false;

  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches
    || (window.navigator as any).standalone === true;

  return isIOS && isStandalone;
}

/**
 * Check if iOS but not installed as PWA
 */
export function isIOSSafari(): boolean {
  if (typeof window === 'undefined') return false;

  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent);
  const isStandalone = (window.navigator as any).standalone === true;

  return isIOS && !isStandalone;
}
