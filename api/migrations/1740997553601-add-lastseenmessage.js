const {
  DB
} = require('./lib');

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Update notificationmessages');

  await DB.collection('notificationmessages').updateMany({
  }, {
    $set: {
      lastSeenMessage: new Date()
    }
  });

  // eslint-disable-next-line no-console
  console.log('Update notificationmessages done');
  next();
};

module.exports.down = function down(next) {
  next();
};
