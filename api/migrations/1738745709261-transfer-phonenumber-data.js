const {
  DB,
  COLLECTION
} = require('./lib');

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-restricted-syntax

  await DB.collection(COLLECTION.PERFORMER).updateMany(
    { phoneNumber: { $exists: true } }, // Match only documents where phoneNumber exists and is not null
    [{ $set: { phone: '$phoneNumber' } }] // Copy phoneNumber to phone
  );
  next();
};

module.exports.down = function down(next) {
  next();
};
