const { reorderSettings } = require('./1681200715221-reordering-settings');
const {
  DB
} = require('./lib');

module.exports.up = async function up(next) {
  const twitterEnabled = await DB.collection('settings').findOne({ key: 'twitterLoginEnabled' });
  if (!twitterEnabled) {
    await DB.collection('settings').insertOne({
      key: 'twitterLoginEnabled',
      value: false,
      name: 'Enable Twitter login',
      description: 'Enable/disable Twitter login. The button will be shown/hided in the user end',
      public: true,
      autoload: false,
      group: 'socials',
      editable: true,
      visible: true,
      type: 'boolean',
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }
  const twitterLoginCallbackUrl = await DB.collection('settings').findOne({ key: 'twitterLoginCallbackUrl' });
  if (!twitterLoginCallbackUrl) {
    await DB.collection('settings').insertOne({
      key: 'twitterLoginCallbackUrl',
      value: `https://${process.env.DOMAIN}/login`,
      name: 'Default twitter login callback URL',
      description: 'Enter callback url for login page. This callback URL must be added in Twitter app',
      public: true,
      autoload: false,
      group: 'socials',
      editable: true,
      visible: true,
      type: 'text',
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }
  const twitterLoginUserRegisterCallbackUrl = await DB.collection('settings').findOne({ key: 'twitterLoginUserRegisterCallbackUrl' });
  if (!twitterLoginUserRegisterCallbackUrl) {
    await DB.collection('settings').insertOne({
      key: 'twitterLoginUserRegisterCallbackUrl',
      value: `https://${process.env.DOMAIN}/fan-register`,
      name: 'Twitter login callback URL for fan register',
      description: 'Enter callback url for fan. This callback URL must be added in Twitter app',
      public: true,
      autoload: false,
      group: 'socials',
      editable: true,
      visible: true,
      type: 'text',
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }
  const twitterLoginModelRegisterCallbackUrl = await DB.collection('settings').findOne({ key: 'twitterLoginModelRegisterCallbackUrl' });
  if (!twitterLoginModelRegisterCallbackUrl) {
    await DB.collection('settings').insertOne({
      key: 'twitterLoginModelRegisterCallbackUrl',
      value: `https://${process.env.DOMAIN}/model-register`,
      name: 'Twitter login callback URL for model register',
      description: 'Enter callback url for model register. This callback URL must be added in Twitter app',
      public: true,
      autoload: false,
      group: 'socials',
      editable: true,
      visible: true,
      type: 'text',
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }

  const googleLoginEnabled = await DB.collection('settings').findOne({ key: 'googleLoginEnabled' });
  if (!googleLoginEnabled) {
    await DB.collection('settings').insertOne({
      key: 'googleLoginEnabled',
      value: false,
      name: 'Enable Google login',
      description: 'Enable/disable Google login. The button will be shown/hided in the user end',
      public: true,
      autoload: false,
      group: 'socials',
      editable: true,
      visible: true,
      type: 'boolean',
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }

  // rename google login key
  await DB.collection('settings').updateOne({
    key: 'googleClientId'
  }, {
    $set: {
      key: 'googleLoginClientId'
    }
  });
  await DB.collection('settings').updateOne({
    key: 'googleClientSecret'
  }, {
    $set: {
      key: 'googleLoginClientSecret'
    }
  });

  await DB.collection('settings').updateOne({
    key: 'twitterClientId'
  }, {
    $set: {
      key: 'twitterLoginClientId'
    }
  });
  await DB.collection('settings').updateOne({
    key: 'twitterClientSecret'
  }, {
    $set: {
      key: 'twitterLoginClientSecret'
    }
  });

  await reorderSettings('socials', [
    'googleHr',
    'googleLoginClientId',
    'googleLoginClientSecret',
    'googleLoginEnabled',
    'twiterHr',
    'twitterLoginClientId',
    'twitterLoginClientSecret',
    'twitterLoginCallbackUrl',
    'twitterLoginUserRegisterCallbackUrl',
    'twitterLoginModelRegisterCallbackUrl',
    'twitterLoginEnabled'
  ]);

  next();
};

module.exports.down = function down(next) {
  next();
};
