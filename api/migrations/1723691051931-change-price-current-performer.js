const {
  DB,
  COLLECTION
} = require('./lib');

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Update performers');
  await DB.collection(COLLECTION.PERFORMER).updateMany({
    monthlyPrice: 2.95,
    yearlyPrice: 2.95
  }, {
    $set: {
      monthlyPrice: 5,
      yearlyPrice: 20
    }
  });

  // eslint-disable-next-line no-console
  console.log('Update performer price done');
  next();
};

module.exports.down = function down(next) {
  next();
};
