const { DB } = require('./lib');

module.exports.up = async function up(next) {
  // Remove talkjsConversationId from teams collection
  await DB.collection('teams').updateMany({}, { $unset: { talkjsConversationId: 1 } });

  // Remove talkjsConversationId from performers collection
  await DB.collection('performers').updateMany({}, { $unset: { talkjsConversationId: 1 } });

  // Remove talkjsConversationId from feeds collection
  await DB.collection('feeds').updateMany({}, { $unset: { talkjsConversationId: 1 } });

  next();
};

module.exports.down = function down(next) {
  next();
};
