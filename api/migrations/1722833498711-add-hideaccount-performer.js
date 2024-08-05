const {
  DB,
  COLLECTION
} = require('./lib');

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Update performers');
  await DB.collection(COLLECTION.PERFORMER).updateMany({
  }, {
    $set: {
      hideAccount: false
    }
  });

  // eslint-disable-next-line no-console
  console.log('Update performer token done');
  next();
};

module.exports.down = function down(next) {
  next();
};
