const { DB, COLLECTION } = require('./lib');

const SETTING_KEYS = {
  SIGHTENGINE_WEBHOOK_SECRET: 'sightengineWebhookSecret'
};

const settings = [
  {
    key: SETTING_KEYS.SIGHTENGINE_WEBHOOK_SECRET,
    value: '',
    name: 'Sightengine webhook secret',
    description: 'https://dashboard.sightengine.com/callbacks -> copy SIGNING SECRET',
    public: false,
    group: 'sightengine',
    editable: true,
    type: 'string',
    ordering: 2
  }
];

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Migrate create Sightengine webhook secret setting');
  await settings.reduce(async (lp, setting) => {
    await lp;
    const checkKey = await DB.collection(COLLECTION.SETTING).findOne({
      key: setting.key
    });
    if (!checkKey) {
      await DB.collection(COLLECTION.SETTING).insertOne({
        ...setting,
        type: setting.type || 'text',
        createdAt: new Date(),
        updatedAt: new Date()
      });
      console.log(`Inserted setting: ${setting.key}`);
    } else {
      console.log(`Setting: ${setting.key} exists`);
    }
  }, Promise.resolve());
  // eslint-disable-next-line no-console
  console.log('Migrate create Sightengine webhook secret setting done');
  next();
};

module.exports.down = function down(next) {
  next();
};
