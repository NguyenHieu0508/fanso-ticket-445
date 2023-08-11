const { DB, COLLECTION } = require('./lib');

const SETTING_KEYS = {
  MINIMUM_SUBSCRIPTION_PRICE: 'minimumSubscriptionPrice',
  MAXIMUM_SUBSCRIPTION_PRICE: 'maximumSubscriptionPrice'
};

const settings = [
  {
    key: SETTING_KEYS.MINIMUM_SUBSCRIPTION_PRICE,
    value: 2.95,
    name: 'Minimum subscription price',
    public: true,
    group: 'subscription',
    editable: true,
    type: 'number',
    autoload: true
  },
  {
    key: SETTING_KEYS.MAXIMUM_SUBSCRIPTION_PRICE,
    value: 300,
    name: 'Maximum subscription price',
    public: true,
    group: 'subscription',
    editable: true,
    type: 'number',
    autoload: true
  }
];

module.exports.up = async function up(next) {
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
  next();
};

module.exports.down = function down(next) {
  next();
};
