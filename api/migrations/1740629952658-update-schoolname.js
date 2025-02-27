const {
  DB
} = require('./lib');

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Update performers');

  await DB.collection('performers').updateMany({
    education: { $exists: true, $ne: '' }
  }, {
    $set: {
      schoolName: ''
    }
  });

  // eslint-disable-next-line no-console
  console.log('Update performers  done');
  next();
};

module.exports.down = function down(next) {
  next();
};
