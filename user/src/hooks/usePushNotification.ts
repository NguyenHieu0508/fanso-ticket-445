import { useState, useEffect, useCallback } from 'react';
import { message } from 'antd';
import {
  initializeFirebase,
  requestNotificationPermission,
  onForegroundMessage,
  isPushNotificationSupported,
  isIOSSafari
} from '@lib/firebase';
import { authService } from '@services/index';

interface PushNotificationConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  messagingSenderId: string;
  appId: string;
  vapidKey: string;
}

interface UsePushNotificationReturn {
  isSupported: boolean;
  isIOSSafariNotPWA: boolean;
  permission: 'default' | 'denied' | 'granted';
  isLoading: boolean;
  isRecovering: boolean;
  requestPermission: () => Promise<boolean>;
}

/**
 * Hook to manage push notification state and registration
 * Handles:
 * - Silent Recovery: Auto-register SW when permission is granted but worker is missing
 * - Hard Block: Detect when permission is denied and provide guidance
 */
export function usePushNotification(config: PushNotificationConfig | null): UsePushNotificationReturn {
  const [isSupported, setIsSupported] = useState(false);
  const [isIOSSafariNotPWA, setIsIOSSafariNotPWA] = useState(false);
  const [permission, setPermission] = useState<'default' | 'denied' | 'granted'>('default');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecovering, setIsRecovering] = useState(false);

  // Check support on mount
  useEffect(() => {
    if (typeof window === 'undefined') return;

    setIsSupported(isPushNotificationSupported());
    setIsIOSSafariNotPWA(isIOSSafari());

    if ('Notification' in window) {
      setPermission(Notification.permission);
    }
  }, []);

  // Initialize Firebase when config is available
  useEffect(() => {
    if (!config || !config.projectId) return;

    initializeFirebase(config);
  }, [config]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!config || !config.vapidKey) return;
    if (!isSupported) return;

    // Only run silent recovery if permission is already granted
    if (Notification.permission !== 'granted') return;

    const handleSub = async () => {
      setIsRecovering(true);
      try {
        const registrations = await navigator.serviceWorker.getRegistrations();
        const hasFCMWorker = registrations.some((reg) => reg.active?.scriptURL.includes('firebase-messaging-sw.js'));

        if (!hasFCMWorker) {
          const token = await requestNotificationPermission(config.vapidKey);
          if (token) {
            await authService.post(
              '/push-notification/register',
              { token, platform: isIOSSafari() ? 'ios-pwa' : 'web' }
            );
          }
        }
      } catch (error) {
        // Silent recovery should not show errors to user
        // eslint-disable-next-line no-console
        console.error('[PushNotification] Silent recovery failed:', error);
      } finally {
        setIsRecovering(false);
      }
    };

    handleSub();
  }, [config, isSupported]);

  // Listen for foreground messages
  useEffect(() => {
    if (!config || permission !== 'granted') return;

    const unsubscribe = onForegroundMessage((payload) => {
      // Show notification using antd message or native notification
      if (payload.notification) {
        message.info({
          content: payload.notification.body,
          duration: 5
        });
      }
    });

    // eslint-disable-next-line consistent-return
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [config, permission]);

  const requestPermission = useCallback(async (): Promise<boolean> => {
    if (!config || !config.vapidKey) {
      message.error('Push notification not configured');
      return false;
    }

    if (!isSupported) {
      message.warning('Push notifications are not supported in this browser');
      return false;
    }

    if (isIOSSafariNotPWA) {
      message.info('To receive notifications on iOS, please add this app to your Home Screen first');
      return false;
    }

    // Case 2: Hard Block - Don't attempt if already denied
    if (Notification.permission === 'denied') {
      return false;
    }

    setIsLoading(true);

    try {
      const token = await requestNotificationPermission(config.vapidKey);

      if (!token) {
        setPermission(Notification.permission);
        return false;
      }

      // Register token with backend
      const response = await authService.post(
        '/push-notification/register',
        { token, platform: isIOSSafari() ? 'ios-pwa' : 'web' }
      );

      if (response.data?.success) {
        setPermission('granted');
        message.success('Notifications enabled!');
        return true;
      }

      return false;
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Failed to register push notification:', error);
      message.error('Failed to enable notifications');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [config, isSupported, isIOSSafariNotPWA]);

  return {
    isSupported,
    isIOSSafariNotPWA,
    permission,
    isLoading,
    isRecovering,
    requestPermission
  };
}

export default usePushNotification;
