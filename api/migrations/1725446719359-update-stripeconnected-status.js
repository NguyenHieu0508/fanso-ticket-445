/* eslint-disable no-await-in-loop */
const {
  DB,
  COLLECTION
} = require('./lib');

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Update performers');
  const performers = await DB.collection(COLLECTION.PERFORMER).find({}).toArray();
  // eslint-disable-next-line no-restricted-syntax
  for (const p of performers) {
    const stripeAccount = await DB.collection(COLLECTION.STRIPECONNECTACCOUNTS).findOne({
      accountId: p?.stripeAccountId
    });
    await DB.collection(COLLECTION.PERFORMER).updateOne({
      _id: p._id
    }, {
      $set: {
        stripeConnected: !!stripeAccount
      }
    });
  }

  // eslint-disable-next-line no-console
  console.log('Update performer stripeConnected done');
  next();
};

module.exports.down = function down(next) {
  next();
};
