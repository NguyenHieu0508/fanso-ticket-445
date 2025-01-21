/* eslint-disable no-await-in-loop */
const {
  DB,
  COLLECTION
} = require('./lib');

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  const stripeAccounts = await DB.collection(COLLECTION.STRIPECONNECTACCOUNTS).find({}).toArray();
  // eslint-disable-next-line no-restricted-syntax

  // eslint-disable-next-line no-restricted-syntax
  for (const acc of stripeAccounts) {
    if (acc.type === 'team') {
      await DB.collection(COLLECTION.STRIPECONNECTACCOUNTS).updateOne({
        _id: acc._id
      }, {
        $set: {
          type: 'team_account',
          business_type: 'individual'
        }
      });
    } else {
      await DB.collection(COLLECTION.STRIPECONNECTACCOUNTS).updateOne({
        _id: acc._id
      }, {
        $set: {
          type: 'performer_account',
          business_type: 'individual'
        }
      });
    }
  }

  // eslint-disable-next-line no-console
  console.log('Update stripeAccount done');
  next();
};

module.exports.down = function down(next) {
  next();
};
