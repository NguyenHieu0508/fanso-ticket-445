/* eslint-disable no-await-in-loop */
const {
  DB,
  COLLECTION
} = require('./lib');

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Update performers');
  const performers = await DB.collection(COLLECTION.PERFORMER).find({}).toArray();
  // eslint-disable-next-line no-restricted-syntax
  for (const p of performers) {
    const sport = await DB.collection(COLLECTION.SPORTS).findOne({
      slug: p.team
    });
    const school = await DB.collection(COLLECTION.SCHOOLS).findOne({
      id: p.education
    });

    await DB.collection(COLLECTION.PERFORMER).updateOne({
      _id: p._id
    }, {
      $set: {
        searchField: (sport?.sport || school?.displayName) ? `${sport?.sport || ''} ${school?.displayName || ''}` : null
      }
    });
  }

  // eslint-disable-next-line no-console
  console.log('Update performer price done');
  next();
};

module.exports.down = function down(next) {
  next();
};
