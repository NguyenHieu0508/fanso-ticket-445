const {
  DB,
  COLLECTION
} = require('./lib');

const SETTING_KEYS = {
  FACEBOOK_LOGIN_ENABLE: 'facebookLoginEnabled',
  FACEBOOK_LOGIN_APP_ID: 'facebookLoginAppId',
  INSTAGRAM_LOGIN_ENABLE: 'instagramLoginEnabled',
  INSTAGRAM_LOGIN_APP_ID: 'instagramLoginAppId',
  INSTAGRAM_LOGIN_APP_SECRET: 'instagramLoginAppSecret',
  INSTAGRAM_LOGIN_REDIRECT_URL: 'instagramLoginRedirectUrl'
};

const settings = [{
  key: SETTING_KEYS.FACEBOOK_LOGIN_ENABLE,
  value: false,
  name: 'Enable/Disable Facebook Login',
  description: '',
  public: true,
  group: 'socials',
  type: 'boolean',
  editable: true,
  visible: true
},
{
  key: SETTING_KEYS.FACEBOOK_LOGIN_APP_ID,
  value: '',
  name: 'Facebook App Id',
  description: 'https://developers.facebook.com/apps/[your-app-id]/fb-login/settings/',
  public: true,
  group: 'socials',
  editable: true,
  visible: true
},
{
  key: SETTING_KEYS.INSTAGRAM_LOGIN_ENABLE,
  value: false,
  name: 'Enable/Disable Instagram Login',
  description: '',
  public: true,
  group: 'socials',
  type: 'boolean',
  editable: true,
  visible: true
},
{
  key: SETTING_KEYS.INSTAGRAM_LOGIN_APP_ID,
  value: '',
  name: 'Instagram App Id',
  description: 'https://developers.facebook.com/apps/[your-app-id]/instagram-basic-display/basic-display/',
  public: true,
  group: 'socials',
  editable: true,
  visible: true
},
{
  key: SETTING_KEYS.INSTAGRAM_LOGIN_APP_SECRET,
  value: '',
  name: 'Instagram App Secret',
  description: 'https://developers.facebook.com/apps/[your-app-id]/instagram-basic-display/basic-display/',
  public: false,
  group: 'socials',
  editable: true,
  visible: true
},
{
  key: SETTING_KEYS.INSTAGRAM_LOGIN_REDIRECT_URL,
  value: `${process.env.USER_URL}/`,
  name: 'Instagram Login Redirect URL',
  description: 'Redirect Url once authorise Instagram done',
  public: false,
  group: 'socials',
  editable: true,
  visible: true
}
];

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Migrate Facebook & Instagra settings');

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
  console.log('Migrate Facebook & Instagram settings done');
  next();
};

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Update Twitter oauth model');
  const users = await DB.collection(COLLECTION.USER).find({
    twitterConnected: true,
    twitterProfile: {
      $exists: true
    }
  });
  const performers = await DB.collection(COLLECTION.PERFORMER).find({
    twitterConnected: true,
    twitterProfile: {
      $exists: true
    }
  });
  // eslint-disable-next-line no-restricted-syntax
  for (const user of users) {
    // eslint-disable-next-line no-await-in-loop
    const checkKey = await DB.collection(COLLECTION.OAUTH_SOCIALS_LOGIN).findOne({
      provider: 'twitter',
      source: 'user',
      sourceId: user._id
    });
    if (!checkKey) {
      // eslint-disable-next-line no-await-in-loop
      await DB.collection(COLLECTION.SETTING).insertOne({
        source: 'user',
        sourceId: user._id,
        provider: 'twitter',
        value: user.twitterProfile,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      // eslint-disable-next-line no-await-in-loop
      await DB.collection(COLLECTION.USER).updateOne({
        _id: user._id
      }, {
        $unset: { twitterProfile: '' }
      });
    }
  }
  // eslint-disable-next-line no-restricted-syntax
  for (const performer of performers) {
    // eslint-disable-next-line no-await-in-loop
    const checkKey = await DB.collection(COLLECTION.OAUTH_SOCIALS_LOGIN).findOne({
      provider: 'twitter',
      source: 'performer',
      sourceId: performer._id
    });
    if (!checkKey) {
      // eslint-disable-next-line no-await-in-loop
      await DB.collection(COLLECTION.SETTING).insertOne({
        source: 'performer',
        sourceId: performer._id,
        provider: 'twitter',
        value: performer.twitterProfile,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      // eslint-disable-next-line no-await-in-loop
      await DB.collection(COLLECTION.PERFORMER).updateOne({
        _id: performer._id
      }, {
        $unset: { twitterProfile: '' }
      });
    }
  }
  // eslint-disable-next-line no-console
  console.log('Update Twitter oauth model done');
  next();
};

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Update Google oauth model');
  const users = await DB.collection(COLLECTION.USER).find({
    googleConnected: true,
    googleProfile: {
      $exists: true
    }
  });
  const performers = await DB.collection(COLLECTION.PERFORMER).find({
    googleConnected: true,
    googleProfile: {
      $exists: true
    }
  });
  // eslint-disable-next-line no-restricted-syntax
  for (const user of users) {
    // eslint-disable-next-line no-await-in-loop
    const checkKey = await DB.collection(COLLECTION.OAUTH_SOCIALS_LOGIN).findOne({
      provider: 'google',
      source: 'user',
      sourceId: user._id
    });
    if (!checkKey) {
      // eslint-disable-next-line no-await-in-loop
      await DB.collection(COLLECTION.SETTING).insertOne({
        source: 'user',
        sourceId: user._id,
        provider: 'google',
        value: user.googleProfile,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      // eslint-disable-next-line no-await-in-loop
      await DB.collection(COLLECTION.USER).updateOne({
        _id: user._id
      }, {
        $unset: { googleProfile: '' }
      });
    }
  }
  // eslint-disable-next-line no-restricted-syntax
  for (const performer of performers) {
    // eslint-disable-next-line no-await-in-loop
    const checkKey = await DB.collection(COLLECTION.OAUTH_SOCIALS_LOGIN).findOne({
      provider: 'google',
      source: 'performer',
      sourceId: performer._id
    });
    if (!checkKey) {
      // eslint-disable-next-line no-await-in-loop
      await DB.collection(COLLECTION.SETTING).insertOne({
        source: 'performer',
        sourceId: performer._id,
        provider: 'google',
        value: performer.googleProfile,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      // eslint-disable-next-line no-await-in-loop
      await DB.collection(COLLECTION.PERFORMER).updateOne({
        _id: performer._id
      }, {
        $unset: { googleProfile: '' }
      });
    }
  }
  // eslint-disable-next-line no-console
  console.log('Update Google oauth model done');
  next();
};

module.exports.down = function down(next) {
  next();
};
