const {
  DB,
  COLLECTION
} = require('./lib');

module.exports.up = async function up(next) {
  const performers = await DB.collection(COLLECTION.PERFORMER).find({}).toArray();
  // eslint-disable-next-line no-restricted-syntax
  for (const p of performers) {
    if (p?.phoneNumber) {
      // eslint-disable-next-line no-await-in-loop
      await DB.collection(COLLECTION.PERFORMER).updateOne({
        _id: p._id
      }, {
        $set: {
          phone: p?.phoneNumber
        }
      });
    }
  }
  next();
};

module.exports.down = function down(next) {
  next();
};
