const { DB, COLLECTION } = require('./lib');

const SETTING_KEYS = {
  STRIPE_ENDPOINT_SECRET: 'stripeEndpointSecret',
  STRIPE_CONNECT_ENDPOINT_SECRET: 'stripeConnectEndpointSecret'
};

const settings = [
  {
    key: SETTING_KEYS.STRIPE_ENDPOINT_SECRET,
    value: '',
    name: 'Stripe webhook secret',
    description: 'Create webhook (Your account - events from) -> copy Signing secret',
    public: false,
    group: 'paymentGateways',
    editable: true,
    type: 'string'
  },
  {
    key: SETTING_KEYS.STRIPE_CONNECT_ENDPOINT_SECRET,
    value: '',
    name: 'Stripe connect webhook secret',
    description: 'Create webhook (Connected and v2 accounts - events from) -> copy Signing secret',
    public: false,
    group: 'paymentGateways',
    editable: true,
    type: 'string'
  }
];

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Migrate create Stripe webhook secret settings');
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
  console.log('Migrate create Stripe webhook secret settings done');
  next();
};

module.exports.down = function down(next) {
  next();
};
