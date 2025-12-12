/* eslint-disable no-await-in-loop */
const {
  DB,
  COLLECTION
} = require('./lib');

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Adding is_nongendered field to sports');
  await DB.collection(COLLECTION.SPORTS).updateMany(
    {},
    { $set: { is_nongendered: false } }
  );
  // eslint-disable-next-line no-console
  console.log('Added is_nongendered field to all sports');
  next();
};

module.exports.down = function down(next) {
  next();
};
