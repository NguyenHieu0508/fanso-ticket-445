const { DB, COLLECTION } = require('./lib');

const SETTING_KEYS = {
  STRIPE_REMINDER_ENABLED: 'stripeErrorReminderEnabled',
  STRIPE_REMINDER_SCHEDULER: 'stripeErrorReminderScheduler'
};

const settings = [
  {
    key: SETTING_KEYS.STRIPE_REMINDER_ENABLED,
    value: false,
    name: 'Enable/Disable',
    public: false,
    group: 'stripe',
    editable: true,
    type: 'boolean'
  },
  {
    key: SETTING_KEYS.STRIPE_REMINDER_SCHEDULER,
    value: '2,5,15',
    name: 'Reminder after days',
    description: 'Reminder scheduler',
    public: false,
    group: 'stripe',
    editable: true,
    type: 'string'
  }

];

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Migrate Stripe sms settings');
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
  console.log('Migrate Stripe reminder settings done');
  next();
};

module.exports.down = function down(next) {
  next();
};
