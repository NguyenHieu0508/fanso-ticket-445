const { DB, COLLECTION } = require('./lib');

const SETTING_KEYS = {
  SIGHTENGINE_WORKFLOW_COLLEGE_PHOTO_FEED: 'sightengineWorkflowCollegePhotoFeed',
  SIGHTENGINE_WORKFLOW_COLLEGE_VIDEO_FEED: 'sightengineWorkflowCollegeVideoFeed'
};

const settings = [
  {
    key: SETTING_KEYS.SIGHTENGINE_WORKFLOW_COLLEGE_PHOTO_FEED,
    value: '',
    name: 'Workflow for College photo feed',
    description: 'https://dashboard.sightengine.com/workflow-configure?new=1&type=image',
    public: false,
    group: 'sightengine',
    editable: true,
    type: 'string',
    ordering: 8
  },
  {
    key: SETTING_KEYS.SIGHTENGINE_WORKFLOW_COLLEGE_VIDEO_FEED,
    value: '',
    name: 'Workflow for College video feed',
    description: 'https://dashboard.sightengine.com/workflow-configure?new=1&type=video',
    public: false,
    group: 'sightengine',
    editable: true,
    type: 'string',
    ordering: 9
  }
];

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Migrate update Sightengine workflows for college settings');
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
  console.log('Migrate update Sightengine workflows for college settings done');
  next();
};

module.exports.down = function down(next) {
  next();
};
