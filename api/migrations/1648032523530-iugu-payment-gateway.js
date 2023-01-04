const {
  DB,
  COLLECTION
} = require('./lib');

const SETTING_KEYS = {
  IUGU_PRODUCTION_MODE: 'iuguProductionMode',
  IUGU_ACCOUNT_ID: 'iuguAccountId',
  IUGU_API_TOKEN: 'iuguApiToken'
};

const settings = [
  {
    key: SETTING_KEYS.IUGU_PRODUCTION_MODE,
    value: false,
    name: 'Production mode',
    description: 'Turn on to enable Production',
    public: true,
    group: 'paymentGateways',
    editable: true,
    type: 'boolean'
  },
  {
    key: SETTING_KEYS.IUGU_ACCOUNT_ID,
    value: '',
    name: 'Iugu Account Id',
    description: 'https://alia.iugu.com/settings/account/general_information -> account number after #',
    public: true,
    group: 'paymentGateways',
    editable: true,
    type: 'string'
  }, {
    key: SETTING_KEYS.IUGU_API_TOKEN,
    value: '',
    name: 'Iugu API token',
    description: 'https://dev.iugu.com/docs/passo-1-token-api',
    public: false,
    group: 'paymentGateways',
    editable: true,
    type: 'string'
  }];

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Migrate IUGU payment gateway settings');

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
  console.log('Migrate IUGU payment gateway settings done');
  next();
};

module.exports.down = function down(next) {
  next();
};
