const { DB, COLLECTION } = require('./lib');

const SETTING_KEYS = {
  SIGHTENGINE_ENABLED: 'sightengineEnabled',
  SIGHTENGINE_API_USER: 'sightengineApiUser',
  SIGHTENGINE_API_SECRET: 'sightengineApiSecret',
  SIGHTENGINE_WORKFLOW_ARCHERY_RIFLE_WRESTLING_PHOTO_FEED: 'sightengineWorkflowArcheryRifleWrestlingPhotoFeed',
  SIGHTENGINE_WORKFLOW_ARCHERY_RIFLE_WRESTLING_VIDEO_FEED: 'sightengineWorkflowArcheryRifleWrestlingVideoFeed',
  SIGHTENGINE_WORKFLOW_DEFAULT_PHOTO_FEED: 'sightengineWorkflowDefaultPhotoFeed',
  SIGHTENGINE_WORKFLOW_DEFAULT_VIDEO_FEED: 'sightengineWorkflowDefaultVideoFeed',
  SIGHTENGINE_WORKFLOW_PHOTO_PROFILE: 'sightengineWorkflowPhotoProfile'
};

const settings = [
  {
    key: SETTING_KEYS.SIGHTENGINE_ENABLED,
    value: false,
    name: 'Enable/Disable',
    public: false,
    group: 'sightengine',
    editable: true,
    type: 'boolean'
  },
  {
    key: SETTING_KEYS.SIGHTENGINE_API_USER,
    value: '',
    name: 'Api User',
    description: 'https://dashboard.sightengine.com/api-credentials',
    public: false,
    group: 'sightengine',
    editable: true,
    type: 'string'
  },
  {
    key: SETTING_KEYS.SIGHTENGINE_API_SECRET,
    value: '',
    name: 'Api Secret',
    description: 'https://dashboard.sightengine.com/api-credentials',
    public: false,
    group: 'sightengine',
    editable: true,
    type: 'string'
  },
  {
    key: SETTING_KEYS.SIGHTENGINE_WORKFLOW_ARCHERY_RIFLE_WRESTLING_PHOTO_FEED,
    value: '',
    name: 'Workflow for Archery, Rifle, Wrestling photo feed',
    description: 'https://dashboard.sightengine.com/workflow-configure?new=1&type=image',
    public: false,
    group: 'sightengine',
    editable: true,
    type: 'string'
  },
  {
    key: SETTING_KEYS.SIGHTENGINE_WORKFLOW_ARCHERY_RIFLE_WRESTLING_VIDEO_FEED,
    value: '',
    name: 'Workflow for Archery, Rifle, Wrestling video feed',
    description: 'https://dashboard.sightengine.com/workflow-configure?new=1&type=video',
    public: false,
    group: 'sightengine',
    editable: true,
    type: 'string'
  },
  {
    key: SETTING_KEYS.SIGHTENGINE_WORKFLOW_DEFAULT_PHOTO_FEED,
    value: '',
    name: 'Workflow for default photo feed',
    description: 'https://dashboard.sightengine.com/workflow-configure?new=1&type=image',
    public: false,
    group: 'sightengine',
    editable: true,
    type: 'string'
  },
  {
    key: SETTING_KEYS.SIGHTENGINE_WORKFLOW_DEFAULT_VIDEO_FEED,
    value: '',
    name: 'Workflow for default video feed',
    description: 'https://dashboard.sightengine.com/workflow-configure?new=1&type=video',
    public: false,
    group: 'sightengine',
    editable: true,
    type: 'string'
  },
  {
    key: SETTING_KEYS.SIGHTENGINE_WORKFLOW_PHOTO_PROFILE,
    value: '',
    name: 'Workflow for photo profile',
    description: 'https://dashboard.sightengine.com/workflow-configure?new=1&type=image',
    public: false,
    group: 'sightengine',
    editable: true,
    type: 'string'
  }
];

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Migrate Sightengine settings');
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
  console.log('Migrate Sightengine settings done');
  next();
};

module.exports.down = function down(next) {
  next();
};
