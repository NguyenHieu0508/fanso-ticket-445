/* eslint-disable no-await-in-loop */
const {
  DB,
  COLLECTION
} = require('./lib');

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Update createdBy conversations');
  const conversations = await DB.collection(COLLECTION.CONVERSATIONS).find({}).toArray();
  // eslint-disable-next-line no-restricted-syntax
  for (const c of conversations) {
    if (c?.recipients.length > 0) {
      await DB.collection(COLLECTION.CONVERSATIONS).updateOne({
        _id: c._id
      }, {
        $set: {
          createdBy: c?.recipients[0].source
        }
      });
    }
  }
  // eslint-disable-next-line no-console
  console.log('Update createdBy conversations done');
  next();
};

module.exports.down = function down(next) {
  next();
};
