const {
  DB
} = require('./lib');

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Update layout email template ');

  await DB.collection('emailtemplates').updateMany({
    key: { $nin: ['layouts/booster', 'layouts/default'] }
  }, {
    $set: {
      layout: 'booster'
    }
  });

  // eslint-disable-next-line no-console
  console.log('Update layout email template done ');
  next();
};

module.exports.down = function down(next) {
  next();
};
