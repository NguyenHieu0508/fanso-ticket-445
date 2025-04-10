/* eslint-disable no-restricted-syntax */
/* eslint-disable no-await-in-loop */
const { readdirSync } = require('fs');
const { readFileSync } = require('fs');
const { join, parse } = require('path');
const { DB, COLLECTION } = require('./lib');

const TEMPLATE_DIR = join(__dirname, '..', 'templates', 'emails');

const templateMap = {
  'send-email-when-stripe-account-cannot-receive-money': {
    name: 'Admin notice that Stripe account cannot receive money',
    subject: 'Stripe Account Unable To Receive Funds',
    desc: 'Email will be sent when Stripe account cannot receive funds'
  },
  'send-email-when-stripe-status-is-restricted': {
    name: 'Admin notice Stripe account is restricted',
    subject: 'Stripe Account Is Restricted',
    desc: 'Emails will be sent to athlete with restricted Stripe account'
  }
};

module.exports.up = async function up(next) {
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
        layout: 'layouts/default',
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }
  }

  next();
};

module.exports.down = function down(next) {
  next();
};
