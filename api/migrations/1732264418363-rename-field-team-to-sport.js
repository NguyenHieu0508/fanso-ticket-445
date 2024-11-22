/* eslint-disable no-await-in-loop */
const {
  DB,
  COLLECTION
} = require('./lib');

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Update performers');
  // eslint-disable-next-line no-restricted-syntax
  await DB.collection(COLLECTION.PERFORMER).updateMany(
    {},
    { $rename: { team: 'sport' } }
  );
  // eslint-disable-next-line no-console
  console.log('Update change rename field team to sport performer done');
  next();
};

module.exports.down = function down(next) {
  next();
};
