/* eslint-disable no-restricted-syntax */
/* eslint-disable no-await-in-loop */
const { readdirSync } = require('fs');
const { readFileSync } = require('fs');
const { join, parse } = require('path');
const { DB, COLLECTION } = require('./lib');

const TEMPLATE_DIR = join(__dirname, '..', 'templates', 'emails');

const templateMap = {
  'parent-invite-join-team': {
    name: 'Join Team Invitation Parent',
    subject: 'Join Team Invitation Sent To Parent',
    desc: 'Join Team Invitation will be sent to athlete\'s parent'
  }
};

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Add email template ');

  const files = readdirSync(TEMPLATE_DIR).filter((f) => f.includes('.html'));
  for (const file of files) {
    const content = readFileSync(join(TEMPLATE_DIR, file)).toString();
    const key = parse(file).name;
    const exist = await DB.collection(COLLECTION.EMAIL_TEMPLATE).findOne({ key });
    if (!exist) {
      templateMap[key] && await DB.collection(COLLECTION.EMAIL_TEMPLATE).insertOne({
        key,
        content,
        subject: templateMap[key] ? templateMap[key].subject : null,
        name: templateMap[key] ? templateMap[key].name : key,
        description: templateMap[key] ? templateMap[key].desc : 'N/A',
        layout: 'booster',
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }
  }
  // eslint-disable-next-line no-console
  console.log('Add email template done ');

  next();
};

module.exports.down = function down(next) {
  next();
};
