/* eslint-disable no-await-in-loop */
const {
  DB,
  COLLECTION
} = require('./lib');

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Update performers');
  const stripeAccounts = await DB.collection(COLLECTION.STRIPECONNECTACCOUNTS).find({}).toArray();
  // eslint-disable-next-line no-restricted-syntax
  for (const acc of stripeAccounts) {
    await DB.collection(COLLECTION.PERFORMER).updateOne({
      _id: acc.sourceId
    }, {
      $set: {
        stripeAccountId: acc.accountId,
        stripeConnected: true
      }
    });
  }

  // eslint-disable-next-line no-console
  console.log('Update performer stripeAccountId done');
  next();
};

module.exports.down = function down(next) {
  next();
};
