const { DB, COLLECTION } = require('./lib');

const SETTING_KEYS = {
  ALLOW_HIGHSCHOOL_COMMENT_HR: 'allowHighschoolCommentHr',
  ALLOW_HIGHSCHOOL_COMMENT: 'allowHighschoolComment'
};

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Migrate allow highschool comment setting');

  const settings = [
    {
      key: SETTING_KEYS.ALLOW_HIGHSCHOOL_COMMENT_HR,
      value: null,
      name: 'High School Comment',
      public: false,
      group: 'customize',
      editable: true,
      type: 'hr'
    },
    {
      key: SETTING_KEYS.ALLOW_HIGHSCHOOL_COMMENT,
      value: true,
      name: 'Allow High School Comment',
      description: 'Turn on to allow comments on high school athlete posts, turn off to disable comments for high school athletes',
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
