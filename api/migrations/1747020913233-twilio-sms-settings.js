const { DB, COLLECTION } = require('./lib');

const SETTING_KEYS = {
  TWILIO_SMS_ENABLED: 'twilioSmsEnabled',
  TWILIO_SMS_ACCOUNT_SID: 'twilioSmsAccountSid',
  TWILIO_SMS_AUTH_TOKEN: 'twilioSmsAuthToken',
  TWILIO_SMS_SENDER_NUMBER: 'twilioSmsSender'
};

const settings = [
  {
    key: SETTING_KEYS.TWILIO_SMS_ENABLED,
    value: false,
    name: 'Enable/Disable',
    public: false,
    group: 'twilio',
    editable: true,
    type: 'boolean'
  },
  {
    key: SETTING_KEYS.TWILIO_SMS_ACCOUNT_SID,
    value: '',
    name: 'Account SID',
    description: 'https://console.twilio.com/us1/account/keys-credentials/api-keys',
    public: false,
    group: 'twilio',
    editable: true,
    type: 'string'
  },
  {
    key: SETTING_KEYS.TWILIO_SMS_AUTH_TOKEN,
    value: '',
    name: 'Account Auth Token',
    description: 'https://console.twilio.com/us1/account/keys-credentials/api-keys',
    public: false,
    group: 'twilio',
    editable: true,
    type: 'string'
  },

  {
    key: SETTING_KEYS.TWILIO_SMS_SENDER_NUMBER,
    value: '',
    name: 'Twilio phone number',
    description: 'https://console.twilio.com -> get your Twilio phone number (eg: +12179099xxx)',
    public: false,
    group: 'twilio',
    editable: true,
    type: 'string'
  }
];

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Migrate Twilio sms settings');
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
  console.log('Migrate Twilio sms settings done');
  next();
};

module.exports.down = function down(next) {
  next();
};
