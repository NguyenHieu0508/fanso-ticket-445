import { useState, useEffect, useCallback, useLayoutEffect } from 'react';
import { message } from 'antd';
import {
  initializeFirebase,
  requestNotificationPermission,
  onForegroundMessage,
  isPushNotificationSupported,
  isIOSSafari,
  getPlatform
} from '@lib/firebase';
import { pushNotificationService } from '@services/index';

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
export function usePushNotification(
  config: PushNotificationConfig | null
): UsePushNotificationReturn {
  const [isSupported, setIsSupported] = useState(false);
  const [isIOSSafariNotPWA, setIsIOSSafariNotPWA] = useState(false);
  const [permission, setPermission] = useState<'default' | 'denied' | 'granted'>('default');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecovering, setIsRecovering] = useState(false);

  // Check support on mount
  useLayoutEffect(() => {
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
        const token = await requestNotificationPermission(config.vapidKey);
        if (token) {
          await pushNotificationService.registerToken(token, getPlatform());
        }
      } catch (error) {
        // Silent recovery should not show errors to user
      } finally {
        setIsRecovering(false);
      }
    };

    handleSub();
  }, [config, isSupported]);

  // Listen for foreground messages
  // useEffect(() => {
  //   if (!config || permission !== 'granted') return;

  //   const unsubscribe = onForegroundMessage((payload) => {
  //     // For data-only messages, data is in payload.data
  //     const data = payload.data || {};
  //     const title = data.title || 'New Notification';
  //     const body = data.body || '';
  //     const link = data.link || '/home';

  //     // Show native push notification for foreground messages
  //     if (Notification.permission === 'granted') {
  //       const notification = new Notification(title, {
  //         body,
  //         icon: '/icons/icon-192.png',
  //         badge: '/icons/icon-192.png',
  //         data: { link, ...data }
  //       });

  //       // Handle notification click
  //       notification.onclick = () => {
  //         window.focus();
  //         window.location.href = link;
  //         notification.close();
  //       };
  //     }
  //   });

  //   // eslint-disable-next-line consistent-return
  //   return () => {
  //     if (unsubscribe) unsubscribe();
  //   };
  // }, [config, permission]);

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
      message.info(
        'To receive notifications on iOS, please add this app to your Home Screen first'
      );
      return false;
    }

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
      const response = await pushNotificationService.registerToken(token, getPlatform());

      if (response.data?.success) {
        setPermission('granted');
        message.success('Notifications enabled!');
      }

      return false;
    } catch (error) {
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
