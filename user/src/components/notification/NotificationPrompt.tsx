import { useState, useEffect } from 'react';
import {
  Button, Modal, Typography, Space, Alert, message
} from 'antd';
import {
  BellOutlined,
  AppleOutlined,
  StopOutlined,
  SettingOutlined,
  CloseOutlined
} from '@ant-design/icons';
import { settingService } from '@services/setting.service';
import { useSelector } from 'react-redux';
import usePushNotification from '../../hooks/usePushNotification';
import style from './notification-prompt.module.scss';

const { Text, Title, Paragraph } = Typography;

interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  messagingSenderId: string;
  appId: string;
  vapidKey: string;
}

interface NotificationPromptProps {
  // eslint-disable-next-line react/require-default-props
  onComplete?: () => void;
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

const STORAGE_KEY = 'notification_prompt_dismissed_until';
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

const isDismissedFor30Days = (): boolean => {
  if (typeof window === 'undefined') return false;
  const dismissedUntil = localStorage.getItem(STORAGE_KEY);
  if (!dismissedUntil) return false;
  return Date.now() < parseInt(dismissedUntil, 10);
};

const dismissFor30Days = (): void => {
  localStorage.setItem(STORAGE_KEY, String(Date.now() + THIRTY_DAYS_MS));
};

export function NotificationPrompt({ onComplete = () => {} }: NotificationPromptProps) {
  const [showIOSModal, setShowIOSModal] = useState(false);
  const [config, setConfig] = useState<FirebaseConfig | null>(null);
  const [isEnabled, setIsEnabled] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const [isFading, setIsFading] = useState(false);
  const [isDismissed, setIsDismissed] = useState(isDismissedFor30Days);
  const {
    isSupported, isIOSSafariNotPWA, permission, isLoading, requestPermission
  } = usePushNotification(config);
  // Fetch Firebase config from settings service
  useEffect(() => {
    const fetchConfig = async () => {
      try {
        const settings = await settingService.valueByKeys(FIREBASE_SETTING_KEYS);
        // Only set config if push notifications are enabled and all required fields are present
        if (
          settings.pushNotificationEnabled
          && settings.firebaseApiKey
          && settings.firebaseProjectId
          && settings.firebaseVapidKey
        ) {
          setIsEnabled(true);
          setConfig({
            apiKey: settings.firebaseApiKey,
            authDomain: settings.firebaseAuthDomain,
            projectId: settings.firebaseProjectId,
            messagingSenderId: settings.firebaseMessagingSenderId,
            appId: settings.firebaseAppId,
            vapidKey: settings.firebaseVapidKey
          });
        }
      } catch (error) {
        message.error('Something went wrong!');
      }
    };

    fetchConfig();
  }, []);

  const handleEnableClick = async () => {
    if (isIOSSafariNotPWA) {
      setShowIOSModal(true);
      return;
    }

    const success = await requestPermission();
    if (success && onComplete) {
      onComplete();
    }
  };

  const handleClose = () => {
    setIsFading(true);
    setTimeout(() => setIsHidden(true), 300);
  };

  const handleDontAskAgain = () => {
    setIsFading(true);
    setTimeout(() => {
      dismissFor30Days();
      setIsDismissed(true);
    }, 300);
  };
  console.log('permission', permission);
  // Don't show if already granted, hidden temporarily, or dismissed for 30 days
  if (permission === 'granted' || isHidden || isDismissed) {
    return null;
  }

  // Case 2: Hard Block - Show guidance when permission is denied
  if (permission === 'denied') {
    return (
      <div className={`${style.blockedAlertWrapper} ${isFading ? style.fadeOut : ''}`}>
        <button
          type="button"
          className={style.alertCloseBtn}
          onClick={handleClose}
          aria-label="Close"
        >
          <CloseOutlined />
        </button>
        <Alert
          type="warning"
          icon={<StopOutlined />}
          message="Notifications are blocked"
          description={(
            <div>
              <Paragraph className={style.blockedDescription}>
                You have blocked notifications for this site. To enable them:
              </Paragraph>
              <ol className={style.blockedList}>
                <li>
                  Click the
                  {' '}
                  <SettingOutlined />
                  {' '}
                  lock icon in the address bar
                </li>
                <li>Find &quot;Notifications&quot; setting</li>
                <li>Change from &quot;Block&quot; to &quot;Allow&quot;</li>
                <li>Refresh this page</li>
              </ol>
              <button type="button" className={style.alertDontAskBtn} onClick={handleDontAskAgain}>
                Don&apos;t ask again
              </button>
            </div>
          )}
          className={style.blockedAlert}
          showIcon
        />
      </div>
    );
  }
  // if (authUser?.name && authUser?.name !== 'wender') return null;
  // Default: Show enable prompt for 'default' permission state
  return (
    <>
      <div className={`${style.notificationPrompt} ${isFading ? style.fadeOut : ''}`}>
        <button type="button" className={style.closeBtn} onClick={handleClose} aria-label="Close">
          <CloseOutlined />
        </button>
        <div className={style.promptContent}>
          <Space>
            <BellOutlined className={style.bellIcon} />
            <Text>Enable notifications to stay updated</Text>
            <Button type="primary" size="small" loading={isLoading} onClick={handleEnableClick}>
              Enable
            </Button>
          </Space>
        </div>
        <button type="button" className={style.dontAskBtn} onClick={handleDontAskAgain}>
          Don&apos;t show again
        </button>
      </div>

      {/* iOS Install Instructions Modal - only rendered for iOS Safari */}
      {isIOSSafariNotPWA && (
        <Modal
          title="Install App for Notifications"
          open={showIOSModal}
          onCancel={() => setShowIOSModal(false)}
          footer={[
            <Button key="close" onClick={() => setShowIOSModal(false)}>
              Got it!
            </Button>
          ]}
        >
          <div className={style.iosModalContent}>
            <AppleOutlined className={style.appleIcon} />
            <Title level={4} className={style.modalTitle}>
              Add to Home Screen
            </Title>
            <Paragraph>
              To receive push notifications on iOS, you need to install this app to your Home
              Screen:
            </Paragraph>
            <div className={style.instructionsList}>
              <Paragraph>
                <Text strong>1.</Text>
                {' '}
                Tap the Share button
              </Paragraph>
              {' '}
              <Paragraph>
                <Text strong>2.</Text>
                {' '}
                Scroll down and tap &quot;Add to Home Screen&quot;
              </Paragraph>
              <Paragraph>
                <Text strong>3.</Text>
                {' '}
                Open the app from your Home Screen
              </Paragraph>
              {' '}
              <Paragraph>
                {' '}
                <Text strong>4.</Text>
                {' '}
                Enable notifications when prompted
              </Paragraph>
              {' '}
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}

export default NotificationPrompt;
