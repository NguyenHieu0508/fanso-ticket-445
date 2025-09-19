const { DB, COLLECTION } = require('./lib');

const SETTING_KEYS = {
  EMOTIVE_SMS_ENABLED: 'emotiveSmsEnabled',
  EMOTIVE_SMS_AUTH_TOKEN: 'emotiveSmsAuthToken',
  EMOTIVE_SMS_LIST_GROWTH_API_KEY: 'emotiveSmsListGrowthApiKey',
  EMOTIVE_SMS_SUBSCRIBE_IDENTIFIER: 'emotiveSubscribeIdentifier'
};

const settings = [
  {
    key: SETTING_KEYS.EMOTIVE_SMS_ENABLED,
    value: false,
    name: 'Enable/Disable',
    public: false,
    group: 'emotive',
    editable: true,
    type: 'boolean'
  },
  {
    key: SETTING_KEYS.EMOTIVE_SMS_AUTH_TOKEN,
    value: '',
    name: 'Account Auth Token',
    description: 'https://emotive.gitbook.io/emotive-lists/reference/authentication',
    public: false,
    group: 'emotive',
    editable: true,
    type: 'string'
  },
  {
    key: SETTING_KEYS.EMOTIVE_SMS_LIST_GROWTH_API_KEY,
    value: '',
    name: 'List Growth API Auth Token',
    description: 'https://emotive.gitbook.io/emotive-lists',
    public: false,
    group: 'emotive',
    editable: true,
    type: 'string'
  },
  {
    key: SETTING_KEYS.EMOTIVE_SMS_SUBSCRIBE_IDENTIFIER,
    value: '',
    name: 'Subscribe Identifier',
    description: 'https://emotive.gitbook.io/emotive-lists',
    public: false,
    group: 'emotive',
    editable: true,
    type: 'string'
  }

];

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Migrate Emotive sms settings');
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
      console.log(`Setting: ${setting.key} exists`);
    }
  }
  // eslint-disable-next-line no-console
  console.log('Migrate Emotive sms settings done');
  next();
};

module.exports.down = function down(next) {
  next();
};
