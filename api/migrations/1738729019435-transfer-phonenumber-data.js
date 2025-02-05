const {
  DB,
  COLLECTION
} = require('./lib');

module.exports.up = async function up(next) {
  const performers = await DB.collection(COLLECTION.PERFORMER).find({}).toArray();
  // eslint-disable-next-line no-restricted-syntax
  for (const p of performers) {
    if (p?.phoneNumber) {
      const phone = p?.phoneNumber.replace(/\s/g, '');
      DB.collection(COLLECTION.PERFORMER).updateOne({
        _id: p._id
      }, {
        $set: {
          phone
        }
      });
    }
  }
  next();
};

module.exports.down = function down(next) {
  next();
};
