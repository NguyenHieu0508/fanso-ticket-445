const { DB, COLLECTION } = require('./lib');

const SETTING_KEYS = {
  NOINDEX_HIGH_SCHOOL_TYPE: 'noindexHighSchoolType'
};

const settings = [
  {
    key: SETTING_KEYS.NOINDEX_HIGH_SCHOOL_TYPE,
    value: true,
    name: 'Noindex for high school type pages',
    description: 'Enable/disable noindex for high school type pages',
    public: true,
    group: 'custom',
    editable: true,
    type: 'boolean',
    visible: true,
    autoload: true
  }
];

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Migrate noindex high school type setting');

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
  console.log('Migrate noindex high school type setting done');
  next();
};

module.exports.down = function down(next) {
  next();
};
