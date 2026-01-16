import { useState, useEffect } from 'react';
import {
  Button, Modal, Typography, Space, Alert
} from 'antd';
import {
  BellOutlined, AppleOutlined, StopOutlined, SettingOutlined
} from '@ant-design/icons';
import { settingService } from '@services/setting.service';
import usePushNotification from '../../hooks/usePushNotification';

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

export function NotificationPrompt({ onComplete = () => { } }: NotificationPromptProps) {
  const [showIOSModal, setShowIOSModal] = useState(false);
  const [config, setConfig] = useState<FirebaseConfig | null>(null);
  const [isEnabled, setIsEnabled] = useState(false);
  const {
    isSupported,
    isIOSSafariNotPWA,
    permission,
    isLoading,
    requestPermission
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
        // eslint-disable-next-line no-console
        console.error('Failed to fetch push notification config:', error);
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

  // Don't show anything if not enabled or not supported
  if (!isEnabled || !isSupported) {
    return null;
  }

  // Don't show if already granted
  if (permission === 'granted') {
    // handleEnableClick();
    return null;
  }

  // Case 2: Hard Block - Show guidance when permission is denied
  if (permission === 'denied') {
    return (
      <Alert
        type="warning"
        icon={<StopOutlined />}
        message="Notifications are blocked"
        description={(
          <div>
            <Paragraph style={{ marginBottom: 8 }}>
              You have blocked notifications for this site. To enable them:
            </Paragraph>
            <ol style={{ margin: 0, paddingLeft: 20 }}>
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
          </div>
        )}
        style={{ marginBottom: 16 }}
        showIcon
      />
    );
  }

  // Default: Show enable prompt for 'default' permission state
  return (
    <>
      <div
        className="notification-prompt"
        style={{
          background: 'linear-gradient(135deg, #005aa0 0%, #003d6d 100%)',
          color: 'white',
          padding: '12px 16px',
          borderRadius: '8px',
          marginBottom: '16px'
        }}
      >
        <Space>
          <BellOutlined style={{ fontSize: 20, color: 'white' }} />
          <Text style={{ color: 'white' }}>Enable notifications to stay updated</Text>
          <Button
            type="primary"
            size="small"
            loading={isLoading}
            onClick={handleEnableClick}
          >
            Enable
          </Button>
        </Space>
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
          <div style={{ textAlign: 'center', padding: '20px 0' }}>
            <AppleOutlined style={{ fontSize: 48, color: '#000' }} />
            <Title level={4} style={{ marginTop: 16 }}>
              Add to Home Screen
            </Title>
            <Paragraph>
              To receive push notifications on iOS, you need to install this app to your Home Screen:
            </Paragraph>
            <div style={{ textAlign: 'left', padding: '0 20px' }}>
              <Paragraph>
                <Text strong>1.</Text>
                {' '}
                Tap the Share button
              </Paragraph>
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
              <Paragraph>
                <Text strong>4.</Text>
                {' '}
                Enable notifications when prompted
              </Paragraph>
            </div>
          </div>
        </Modal>
      )}

    </>
  );
}

export default NotificationPrompt;
