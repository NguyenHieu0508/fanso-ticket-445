const { DB, COLLECTION } = require('./lib');

const SETTING_KEYS = {
  CSVBOX_LICENSE_KEY: 'csvboxLicenseKey'
};

const settings = [
  {
    key: SETTING_KEYS.CSVBOX_LICENSE_KEY,
    value: '',
    name: 'Sheet License Key',
    description: 'https://app.csvbox.io/sheets -> Add Sheet -> Copy Sheet License Key',
    public: true,
    group: 'csvbox',
    editable: true,
    visible: true,
    autoload: true
  }
];

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Migrate CSVbox settings');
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
  console.log('Migrate CSVbox settings done');
  next();
};

module.exports.down = function down(next) {
  next();
};
