const { DB, COLLECTION } = require('./lib');

const SETTING_KEYS = {
  EMAIL_RATE_LIMIT_HR: 'emailRateLimitHr',
  EMAIL_RATE_LIMIT_MAX: 'emailRateLimitMax',
  EMAIL_RATE_LIMIT_WINDOW: 'emailRateLimitWindow'
};

const settings = [
  {
    key: SETTING_KEYS.EMAIL_RATE_LIMIT_MAX,
    value: 3,
    name: 'Maximum Emails Per Window',
    description:
      'Maximum number of emails a single recipient can receive within the rate limit window. Set to 0 to disable rate limiting.',
    group: 'email',
    type: 'number',
    public: false,
    editable: true,
    visible: true,
    autoload: true
  },
  {
    key: SETTING_KEYS.EMAIL_RATE_LIMIT_WINDOW,
    value: 180,
    name: 'Rate Limit Time (seconds)',
    description:
      'Time in seconds for email rate limiting. Default is 180 seconds (3 minutes).',
    group: 'email',
    type: 'number',
    public: false,
    editable: true,
    visible: true,
    autoload: true
  }
];

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Migrating email rate limit settings...');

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
        type: setting.type || 'text',
        createdAt: new Date(),
        updatedAt: new Date()
      });
      // eslint-disable-next-line no-console
      console.log(`Inserted setting: ${setting.key}`);
    } else {
      // eslint-disable-next-line no-console
      console.log(`Setting: ${setting.key} already exists`);
    }
  }

  // eslint-disable-next-line no-console
  console.log('Email rate limit settings migration completed.');
  next();
};

module.exports.down = async function down(next) {
  // eslint-disable-next-line no-console
  console.log('Rolling back email rate limit settings...');

  // eslint-disable-next-line no-restricted-syntax
  for (const setting of settings) {
    // eslint-disable-next-line no-await-in-loop
    await DB.collection(COLLECTION.SETTING).deleteOne({
      key: setting.key
    });
    // eslint-disable-next-line no-console
    console.log(`Deleted setting: ${setting.key}`);
  }

  // eslint-disable-next-line no-console
  console.log('Email rate limit settings rollback completed.');
  next();
};
