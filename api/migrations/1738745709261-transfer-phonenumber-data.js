const {
  DB,
  COLLECTION
} = require('./lib');

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-restricted-syntax

  await DB.collection(COLLECTION.PERFORMER).updateMany({
  }, [{ $set: { phone: '$phoneNumber' } }]);
  next();
};

module.exports.down = function down(next) {
  next();
};
