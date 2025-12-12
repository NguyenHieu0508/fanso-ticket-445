/* eslint-disable no-await-in-loop */
const {
  DB,
  COLLECTION
} = require('./lib');

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Adding Band to sports collection');

  // Check if Band already exists
  const existingSport = await DB.collection(COLLECTION.SPORTS).findOne({
    slug: 'band'
  });

  if (!existingSport) {
    await DB.collection(COLLECTION.SPORTS).insertOne({
      slug: 'band',
      gender: 'Non-gendered',
      is_men: false,
      is_women: false,
      sport: 'Band',
      season: '',
      is_nongendered: true
    });
    // eslint-disable-next-line no-console
    console.log('Band sport added successfully');
  } else {
    // eslint-disable-next-line no-console
    console.log('Band sport already exists');
  }

  next();
};

module.exports.down = function down(next) {
  // eslint-disable-next-line no-console
  console.log('Removing Band from sports collection');

  DB.collection(COLLECTION.SPORTS).deleteOne({
    slug: 'band'
  }).then(() => {
    // eslint-disable-next-line no-console
    console.log('Band sport removed');
    next();
  });
};
