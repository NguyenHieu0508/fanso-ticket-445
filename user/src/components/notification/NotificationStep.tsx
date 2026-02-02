import React, { useEffect, useState } from 'react';
import { BellOutlined } from '@ant-design/icons';
import { Button, Typography, message } from 'antd';
import { settingService } from '@services/setting.service';
import usePushNotification from '../../hooks/usePushNotification';
import styles from './notification-step.module.scss';

const { Text } = Typography;

interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  messagingSenderId: string;
  appId: string;
  vapidKey: string;
}

const FIREBASE_SETTING_KEYS = [
  'pushNotificationEnabled',
  'firebaseApiKey',
  'firebaseAuthDomain',
  'firebaseProjectId',
  'firebaseMessagingSenderId',
  'firebaseAppId',
  'firebaseVapidKey'
];

const NOTIFICATION_STORAGE_KEY = 'notification_step_dismissed_until';
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

const isNotificationDismissedFor30Days = (): boolean => {
  if (typeof window === 'undefined') return false;
  const dismissedUntil = localStorage.getItem(NOTIFICATION_STORAGE_KEY);
  if (!dismissedUntil) return false;
  return Date.now() < parseInt(dismissedUntil, 10);
};

const dismissNotificationFor30Days = (): void => {
  localStorage.setItem(NOTIFICATION_STORAGE_KEY, String(Date.now() + THIRTY_DAYS_MS));
};

interface NotificationStepProps {
  // eslint-disable-next-line react/require-default-props
  className?: string;
}

function NotificationStep({ className = '' }: NotificationStepProps) {
  const [firebaseConfig, setFirebaseConfig] = useState<FirebaseConfig | null>(null);
  const [isPushEnabled, setIsPushEnabled] = useState(false);
  const [isNotificationDismissed, setIsNotificationDismissed] = useState(isNotificationDismissedFor30Days);
  const {
    permission, isLoading: isNotificationLoading, requestPermission
  } = usePushNotification(firebaseConfig);

  // Fetch Firebase config
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const fetchedSettings = await settingService.valueByKeys(FIREBASE_SETTING_KEYS);
        if (
          fetchedSettings.pushNotificationEnabled
          && fetchedSettings.firebaseApiKey
          && fetchedSettings.firebaseProjectId
          && fetchedSettings.firebaseVapidKey
        ) {
          setIsPushEnabled(true);
          setFirebaseConfig({
            apiKey: fetchedSettings.firebaseApiKey,
            authDomain: fetchedSettings.firebaseAuthDomain,
            projectId: fetchedSettings.firebaseProjectId,
            messagingSenderId: fetchedSettings.firebaseMessagingSenderId,
            appId: fetchedSettings.firebaseAppId,
            vapidKey: fetchedSettings.firebaseVapidKey
          });
        }
      } catch (error) {
        // Silently fail - notifications are optional
      }
    };
    fetchConfig();
  }, []);

  const handleEnableNotifications = async () => {
    const success = await requestPermission();
    if (success) {
      message.success('Notifications enabled!');
    }
  };

  const handleDismissNotification = () => {
    dismissNotificationFor30Days();
    setIsNotificationDismissed(true);
  };

  // Don't show if: push is not enabled, not supported, already granted, or dismissed
  if (!isPushEnabled || permission === 'granted' || isNotificationDismissed) {
    return null;
  }

  return (
    <div className={`${styles.notificationStep} ${className}`}>
      <div className={styles.item}>
        <div className={styles.icon}>
          <BellOutlined style={{ fontSize: 21, color: '#1677ff' }} />
        </div>
        <div className={styles.text}>
          <div className={styles.notificationContent}>
            <span>
              <a
                role="button"
                tabIndex={0}
                onClick={handleEnableNotifications}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') handleEnableNotifications();
                }}
                style={{ cursor: 'pointer' }}
              >
                Enable
              </a>
              {' '}
              notifications to stay updated
            </span>
            <div className={styles.notificationActions}>
              <Button
                type="primary"
                size="small"
                loading={isNotificationLoading}
                onClick={handleEnableNotifications}
              >
                Enable
              </Button>
              <button
                type="button"
                className={styles.dontShowBtn}
                onClick={handleDismissNotification}
              >
                Don&apos;t show again
              </button>
            </div>
          </div>
          <br />
          <Text className={styles.subText}>Get notified about new activity and messages.</Text>
        </div>
      </div>
    </div>
  );
}

export default NotificationStep;
