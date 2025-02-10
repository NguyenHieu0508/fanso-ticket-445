const {
  DB
} = require('./lib');

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Update payment card ');

  await DB.collection('paymentcards').updateMany({
  }, {
    $set: {
      source: 'user'
    }
  });

  await DB.collection('paymentcustomers').updateMany({
  }, {
    $set: {
      source: 'user'
    }
  });

  // eslint-disable-next-line no-console
  console.log('Update payment card  done');
  next();
};

module.exports.down = function down(next) {
  next();
};
