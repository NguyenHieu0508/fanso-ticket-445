/* eslint-disable no-await-in-loop */
const {
  DB,
  COLLECTION
} = require('./lib');

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  await DB.collection(COLLECTION.TEAMS).updateMany(
    {},
    { $rename: { subscriptionPrice: 'monthlySubscriptionPrice' } }
  );
  // eslint-disable-next-line no-console
  console.log('Update rename field subscriptionPrice to monthlySubscriptionPrice done');
  next();
};

module.exports.down = function down(next) {
  next();
};
