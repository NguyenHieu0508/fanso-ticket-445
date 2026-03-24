/* eslint-disable no-await-in-loop */
const { DB, COLLECTION } = require('./lib');

const SETTING_KEYS = {
  EMAIL_NOTIFICATION_NEW_POST: 'emailNotificationNewPost',
  EMAIL_NOTIFICATION_NEW_MESSAGE: 'emailNotificationNewMessage'
};

const settings = [
  {
    key: SETTING_KEYS.EMAIL_NOTIFICATION_NEW_POST,
    value: true,
    name: 'Email notification for new post',
    description: 'Send email notification to subscribers when an athlete creates a new post',
    group: 'email',
    type: 'boolean',
    public: false,
    editable: true,
    visible: true,
    autoload: true,
    ordering: 5
  },
  {
    key: SETTING_KEYS.EMAIL_NOTIFICATION_NEW_MESSAGE,
    value: true,
    name: 'Email notification for new message',
    description: 'Send email notification to recipient when they receive a new message (only for subscribers)',
    group: 'email',
    type: 'boolean',
    public: false,
    editable: true,
    visible: true,
    autoload: true,
    ordering: 6
  }
];

module.exports.up = async function up(next) {
  console.log('Migrate Email Notification settings');
  // eslint-disable-next-line no-restricted-syntax
  for (const setting of settings) {
    const checkKey = await DB.collection(COLLECTION.SETTING).findOne({
      key: setting.key
    });
    if (!checkKey) {
      await DB.collection(COLLECTION.SETTING).insertOne({
        ...setting,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      console.log(`Inserted setting: ${setting.key}`);
    } else {
      console.log(`Setting: ${setting.key} exists`);
    }
  }
  next();
};

module.exports.down = function down(next) {
  next();
};
