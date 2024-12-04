const {
  DB,
  COLLECTION
} = require('./lib');

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Update stripe account');
  // eslint-disable-next-line no-restricted-syntax
  await DB.collection(COLLECTION.STRIPECONNECTACCOUNTS).updateMany({
  }, {
    $set: {
      type: 'individual'
    }
  });

  // eslint-disable-next-line no-console
  console.log('Update stripe account done');
  next();
};

module.exports.down = function down(next) {
  next();
};
