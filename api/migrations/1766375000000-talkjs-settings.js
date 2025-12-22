const { DB, COLLECTION } = require('./lib');

const SETTING_KEYS = {
  TALKJS_APP_ID: 'talkjsAppId',
  TALKJS_SECRET_KEY: 'talkjsSecretKey',
  TALKJS_ENABLED: 'talkjsEnabled'
};

const settings = [
  {
    key: SETTING_KEYS.TALKJS_ENABLED,
    value: false,
    name: 'Enable TalkJS',
    description: 'Enable or disable TalkJS chat integration',
    group: 'talkjs',
    type: 'boolean',
    public: true,
    editable: true,
    visible: true,
    autoload: true
  },
  {
    key: SETTING_KEYS.TALKJS_APP_ID,
    value: '',
    name: 'TalkJS App ID',
    description: 'TalkJS App ID for chat integration',
    group: 'talkjs',
    type: 'text',
    public: true,
    editable: true,
    visible: true,
    autoload: true
  },
  {
    key: SETTING_KEYS.TALKJS_SECRET_KEY,
    value: '',
    name: 'TalkJS Secret Key',
    description: 'TalkJS Secret Key for secure chat integration (Identity Verification)',
    group: 'talkjs',
    type: 'text',
    public: false,
    editable: true,
    visible: true,
    autoload: false
  }
];

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Migrate TalkJS settings');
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
  console.log('Migrate TalkJS settings done');
  next();
};

module.exports.down = function down(next) {
  next();
};
