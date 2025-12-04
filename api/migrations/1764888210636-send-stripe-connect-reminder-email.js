const { DB, COLLECTION } = require('./lib');

const SETTING_KEYS = {
  STRIPE_REMINDER_ENABLED: 'x`',
  STRIPE_REMINDER_SCHEDULER: 'stripeErrorReminderScheduler',
  STRIPE_NOTIFICATION_RESTRICTED_ACCOUNTS: 'stripeNotificationRestrictedAccounts',
  STRIPE_NOTIFICATION_DISABLED_ACCOUNTS: 'stripeNotificationDisabledAccounts'
};

const settings = [
  {
    key: SETTING_KEYS.STRIPE_NOTIFICATION_RESTRICTED_ACCOUNTS,
    value: false,
    name: 'Enable/Disable',
    description: 'Send email to restricted stripe accounts',
    public: false,
    group: 'stripe',
    editable: true,
    type: 'boolean'
  },
  {
    key: SETTING_KEYS.STRIPE_NOTIFICATION_DISABLED_ACCOUNTS,
    name: 'Enable/Disable',
    description: 'Send email to disabled stripe accounts',
    value: false,
    public: false,
    group: 'stripe',
    editable: true,
    type: 'boolean'
  }
];

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Migrate Stripe email settings');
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
      // eslint-disable-next-line no-await-in-loop
      await DB.collection(COLLECTION.SETTING).updateOne({
        key: setting.key
      }, {
        $set: {
          description: setting.description
        }
      }); 
      // eslint-disable-next-line no-console
      console.log(`Setting: ${setting.key} exists`);
    }
  }
  // eslint-disable-next-line no-console
  console.log('Migrate Stripe email settings done');
  next();
};

module.exports.down = function down(next) {
  next();
};
