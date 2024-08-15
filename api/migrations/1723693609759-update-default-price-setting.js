const { DB, COLLECTION } = require('./lib');
const { reorderSettings } = require('./1681200715221-reordering-settings');

const SETTING_KEYS = {
  MONTHLY_SUBSCRIPTION_DEFAULT_PRICE: 'monthlySubscriptionDefaultPrice',
  YEARLY_SUBSCRIPTION_DEFAULT_PRICE: 'yearlySubscriptionDefaultPrice'
};

const settings = [
  {
    key: SETTING_KEYS.MONTHLY_SUBSCRIPTION_DEFAULT_PRICE,
    value: 5,
    name: 'Monthly Subscription Default Price',
    public: true,
    group: 'subscription',
    editable: true,
    type: 'number',
    autoload: true
  },
  {
    key: SETTING_KEYS.YEARLY_SUBSCRIPTION_DEFAULT_PRICE,
    value: 20,
    name: 'Yearly Subscription Default Price',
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
  // Reorder settings
  await reorderSettings('subscription', [
    SETTING_KEYS.MONTHLY_SUBSCRIPTION_DEFAULT_PRICE,
    SETTING_KEYS.YEARLY_SUBSCRIPTION_DEFAULT_PRICE
  ]);

  await DB.collection(COLLECTION.SETTING).updateMany({ group: 'subscription' }, { $set: { group: 'pricing' } });

  next();
};

module.exports.down = function down(next) {
  next();
};
