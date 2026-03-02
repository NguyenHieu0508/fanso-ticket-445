const { DB, COLLECTION } = require('./lib');

const SETTING_KEYS = {
  HIGHSCHOOL_REGISTRATION_HR: 'highschoolRegistrationHr',
  HIGHSCHOOL_REGISTRATION: 'highschoolRegistration'
};

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Migrate highschool registration setting');

  const settings = [
    {
      key: SETTING_KEYS.HIGHSCHOOL_REGISTRATION_HR,
      value: null,
      name: 'High School Registration',
      public: false,
      group: 'customize',
      editable: true,
      type: 'hr'
    },
    {
      key: SETTING_KEYS.HIGHSCHOOL_REGISTRATION,
      value: true,
      name: 'High School Registration',
      description: 'Turn on to display high school tab in athlete registration, turn off to hide it',
      group: 'customize',
      public: true,
      type: 'boolean',
      editable: true,
      visible: true,
      autoload: true
    }
  ];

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

  next();
};

module.exports.down = function down(next) {
  next();
};
