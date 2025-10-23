/* eslint-disable no-await-in-loop */
const {
  DB
} = require('../migrations/lib');

module.exports = async () => {
  // eslint-disable-next-line no-restricted-syntax
  await DB.collection('settings').updateOne(
    { key: 'twilioSmsEnabled', group: 'twilio' },
    { $set: { public: true, autoload: true } }
  );
};
