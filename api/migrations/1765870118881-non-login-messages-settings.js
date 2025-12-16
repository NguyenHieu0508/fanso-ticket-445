const { DB, COLLECTION } = require('./lib');

const SETTING_KEYS = {
  POPUP_HR_SETTING: 'popupHrSetting',
  TEAM_MESSAGE: 'teamMessage',
  ATHLETE_WITH_TEAM_MESSAGE: 'athleteWithTeamMessage',
  ATHLETE_NO_TEAM_MESSAGE: 'athleteNoTeamMessage'
};

const settings = [
  {
    key: SETTING_KEYS.POPUP_HR_SETTING,
    value: null,
    name: 'Popup Settings',
    public: false,
    group: 'customize',
    editable: true,
    type: 'hr'
  },
  {
    key: SETTING_KEYS.TEAM_MESSAGE,
    value: "booster is a private social network for teams and student-athletes.  You can support {team_name}.  In addition to providing needs support, you become a member of this behind-the-scenes community to learn about and be a part of the team's community.  You'll see posts and videos from team members and others.",
    name: 'Team Page Message',
    description: 'Message shown to non-logged-in users on Team pages. Supported placeholders: {team_name}',
    group: 'customize',
    type: 'textarea',
    public: true,
    editable: true,
    visible: true,
    autoload: true
  },
  {
    key: SETTING_KEYS.ATHLETE_WITH_TEAM_MESSAGE,
    value: "booster is a private social network for teams and student-athletes.  You can support {athlete_name} on {(team_names)}.  In addition to providing needs support, you become a member of this behind-the-scenes community to learn about and be a part of the team's community.  You'll see posts and videos from team members and others.",
    name: 'Athlete (with Team) Message',
    description: 'Message shown to non-logged-in users on Athlete pages when they have a team. Supported placeholders: {athlete_name}, {(team_names)}',
    group: 'customize',
    type: 'textarea',
    public: true,
    editable: true,
    visible: true,
    autoload: true
  },
  {
    key: SETTING_KEYS.ATHLETE_NO_TEAM_MESSAGE,
    value: "booster is a private social network for teams and student-athletes.  You can support {athlete_name}.  In addition to providing needs support, you become a member of this behind-the-scenes community to learn about and be a part of {athlete_name}'s community.",
    name: 'Athlete (No Team) Message',
    description: 'Message shown to non-logged-in users on Athlete pages when they do NOT have a team. Supported placeholders: {athlete_name}',
    group: 'customize',
    type: 'textarea',
    public: true,
    editable: true,
    visible: true,
    autoload: true
  }
];

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Migrate popup settings');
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
  console.log('Migrate non-login popup settings done');
  next();
};

module.exports.down = function down(next) {
  next();
};
