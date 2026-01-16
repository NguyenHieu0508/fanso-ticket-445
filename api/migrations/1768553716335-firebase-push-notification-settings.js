const { DB, COLLECTION } = require('./lib');

const SETTING_KEYS = {
  FIREBASE_API_KEY: 'firebaseApiKey',
  FIREBASE_AUTH_DOMAIN: 'firebaseAuthDomain',
  FIREBASE_PROJECT_ID: 'firebaseProjectId',
  FIREBASE_MESSAGING_SENDER_ID: 'firebaseMessagingSenderId',
  FIREBASE_APP_ID: 'firebaseAppId',
  FIREBASE_CLIENT_EMAIL: 'firebaseClientEmail',
  FIREBASE_PRIVATE_KEY: 'firebasePrivateKey',
  FIREBASE_VAPID_KEY: 'firebaseVapidKey',
  PUSH_NOTIFICATION_ENABLED: 'pushNotificationEnabled'
};

const settings = [
  {
    key: SETTING_KEYS.PUSH_NOTIFICATION_ENABLED,
    value: false,
    name: 'Enable Push Notifications',
    description: 'Enable or disable push notifications via Firebase Cloud Messaging',
    group: 'pushNotification',
    type: 'boolean',
    public: true,
    editable: true,
    visible: true,
    autoload: true
  },
  {
    key: SETTING_KEYS.FIREBASE_API_KEY,
    value: '',
    name: 'Firebase API Key',
    description: 'Firebase Web API Key from Firebase Console > Project Settings',
    group: 'pushNotification',
    type: 'text',
    public: true,
    editable: true,
    visible: true,
    autoload: true
  },
  {
    key: SETTING_KEYS.FIREBASE_AUTH_DOMAIN,
    value: '',
    name: 'Firebase Auth Domain',
    description: 'Firebase Auth Domain (e.g., your-project.firebaseapp.com)',
    group: 'pushNotification',
    type: 'text',
    public: true,
    editable: true,
    visible: true,
    autoload: true
  },
  {
    key: SETTING_KEYS.FIREBASE_PROJECT_ID,
    value: '',
    name: 'Firebase Project ID',
    description: 'Firebase Project ID from Firebase Console',
    group: 'pushNotification',
    type: 'text',
    public: true,
    editable: true,
    visible: true,
    autoload: true
  },
  {
    key: SETTING_KEYS.FIREBASE_MESSAGING_SENDER_ID,
    value: '',
    name: 'Firebase Messaging Sender ID',
    description:
      'Firebase Cloud Messaging Sender ID from Firebase Console > Project Settings > Cloud Messaging',
    group: 'pushNotification',
    type: 'text',
    public: true,
    editable: true,
    visible: true,
    autoload: true
  },
  {
    key: SETTING_KEYS.FIREBASE_APP_ID,
    value: '',
    name: 'Firebase App ID',
    description: 'Firebase Web App ID from Firebase Console > Project Settings > Your Apps',
    group: 'pushNotification',
    type: 'text',
    public: true,
    editable: true,
    visible: true,
    autoload: true
  },
  {
    key: SETTING_KEYS.FIREBASE_CLIENT_EMAIL,
    value: '',
    name: 'Firebase Client Email',
    description:
      'Firebase Service Account client email (e.g., firebase-adminsdk-xxx@project.iam.gserviceaccount.com)',
    group: 'pushNotification',
    type: 'text',
    public: false,
    editable: true,
    visible: true,
    autoload: false
  },
  {
    key: SETTING_KEYS.FIREBASE_PRIVATE_KEY,
    value: '',
    name: 'Firebase Private Key',
    description: 'Firebase Service Account private key (from JSON key file)',
    group: 'pushNotification',
    type: 'text',
    public: false,
    editable: true,
    visible: true,
    autoload: false
  },
  {
    key: SETTING_KEYS.FIREBASE_VAPID_KEY,
    value: '',
    name: 'Firebase VAPID Key',
    description:
      'VAPID key for web push (from Firebase Console > Project Settings > Cloud Messaging)',
    group: 'pushNotification',
    type: 'text',
    public: true,
    editable: true,
    visible: true,
    autoload: true
  }
];

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Migrate Firebase Push Notification settings');
  // eslint-disable-next-line no-restricted-syntax
  for (const setting of settings) {
    // eslint-disable-next-line no-await-in-loop
    const checkKey = await DB.collection(COLLECTION.SETTING).findOne({
      key: setting.key
    });
    if (!checkKey) {
      // eslint-disable-next-line no-await-in-loop
      await DB.collection(COLLECTION.SETTING).insertOne({
        ...setting,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      // eslint-disable-next-line no-console
      console.log(`Inserted setting: ${setting.key}`);
    } else {
      // eslint-disable-next-line no-console
      console.log(`Setting: ${setting.key} exists`);
    }
  }
  // eslint-disable-next-line no-console
  console.log('Migrate Firebase Push Notification settings done');
  next();
};

module.exports.down = function down(next) {
  next();
};
