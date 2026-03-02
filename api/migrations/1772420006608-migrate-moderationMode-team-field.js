const { DB, COLLECTION } = require('./lib');

module.exports.up = async function up(next) {
  console.log('Updating moderationMode field for teams...');
  await DB.collection(COLLECTION.TEAMS).updateMany(
    { educationType: { $in: ['College', 'Other'] } },
    {
      $set: { moderationMode: 'post_if_ai_passed' }
    }
  );

  await DB.collection(COLLECTION.TEAMS).updateMany(
    { educationType: { $nin: ['College', 'Other'] } },
    {
      $set: { moderationMode: 'manual_moderation' }
    }
  );
  console.log('Update moderationMode field for teams done');
  next();
};

module.exports.down = function down(next) {
  next();
};
