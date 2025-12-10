const { DB, COLLECTION } = require('./lib');

const SETTING_KEYS = {
  FEED_DISPLAY_HR: 'feedDisplayHr',
  IS_GRID_FEED_DESKTOP: 'isGridFeedDesktop',
  IS_GRID_FEED_MOBILE: 'isGridFeedMobile'
};

const settings = [
  {
    key: SETTING_KEYS.FEED_DISPLAY_HR,
    value: null,
    name: 'Feed Display',
    public: false,
    group: 'customize',
    editable: true,
    type: 'hr'
  },
  {
    key: SETTING_KEYS.IS_GRID_FEED_DESKTOP,
    value: true,
    name: 'Grid feed on desktop',
    description: 'Turn on to display the feed in grid view, turn off to display it in list view (on desktop)',
    group: 'customize',
    type: 'boolean',
    public: true,
    editable: true,
    visible: true,
    autoload: true
  },
  {
    key: SETTING_KEYS.IS_GRID_FEED_MOBILE,
    value: true,
    name: 'Grid feed on mobile',
    description: 'Turn on to display the feed in grid view, turn off to display it in list view (on mobile)',
    group: 'customize',
    type: 'boolean',
    public: true,
    editable: true,
    visible: true,
    autoload: true
  }
];

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Migrate customize tab settings');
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
  console.log('Migrate customize tab settings done');
  next();
};

module.exports.down = function down(next) {
  next();
};
