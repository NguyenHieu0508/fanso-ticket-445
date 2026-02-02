const { DB, COLLECTION } = require('./lib');

const SETTING_KEYS = {
  HUBSPOT_ENABLED: 'hubspotEnabled',
  HUBSPOT_ACCESS_TOKEN: 'hubspotAccessToken',
  HUBSPOT_PORTAL_ID: 'hubspotPortalId',
  HUBSPOT_FORM_GUID: 'hubspotFormGuid'
};

const settings = [
  {
    key: SETTING_KEYS.HUBSPOT_ENABLED,
    value: false,
    name: 'Enable/Disable',
    public: false,
    group: 'hubspot',
    editable: true,
    type: 'boolean'
  },
  {
    key: SETTING_KEYS.HUBSPOT_ACCESS_TOKEN,
    value: '',
    name: 'Access Token',
    description: 'Your private app -> Auth -> Access token',
    public: false,
    group: 'hubspot',
    editable: true,
    type: 'string'
  },
  {
    key: SETTING_KEYS.HUBSPOT_PORTAL_ID,
    value: '',
    name: 'Portal Id',
    description: 'Ex: https://app-na2.hubspot.com/forms/123456789/views/all_forms -> 123456789',
    public: false,
    group: 'hubspot',
    editable: true,
    type: 'string'
  },
  {
    key: SETTING_KEYS.HUBSPOT_FORM_GUID,
    value: '',
    name: 'Form Guid',
    description: 'Ex: https://app-na2.hubspot.com/forms/123456789/new-editor/f867a68a-73d9-43a4-ac5d-5fa8b8d9778f -> f867a68a-73d9-43a4-ac5d-5fa8b8d9778f',
    public: false,
    group: 'hubspot',
    editable: true,
    type: 'string'
  }
];

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Migrate HubSpot settings');
  await settings.reduce(async (lp, setting, index) => {
    await lp;
    const checkKey = await DB.collection(COLLECTION.SETTING).findOne({
      key: setting.key
    });
    if (!checkKey) {
      await DB.collection(COLLECTION.SETTING).insertOne({
        ...setting,
        type: setting.type || 'text',
        ordering: index,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      // eslint-disable-next-line no-console
      console.log(`Inserted setting: ${setting.key}`);
    } else {
      // eslint-disable-next-line no-console
      console.log(`Setting: ${setting.key} exists`);
    }
  }, Promise.resolve());
  // eslint-disable-next-line no-console
  console.log('Migrate HubSpot settings done');
  next();
};

module.exports.down = function down(next) {
  next();
};
