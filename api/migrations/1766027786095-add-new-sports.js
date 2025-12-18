/* eslint-disable no-await-in-loop */
const {
  DB,
  COLLECTION
} = require('./lib');

const newSports = [
  {
    slug: 'orchestra',
    gender: 'Non-gendered',
    is_men: false,
    is_women: false,
    sport: 'Orchestra',
    season: '',
    is_nongendered: true
  },
  {
    slug: 'cheer',
    gender: 'Non-gendered',
    is_men: false,
    is_women: false,
    sport: 'Cheerleading',
    season: '',
    is_nongendered: true
  },
  {
    slug: 'ffa',
    gender: 'Non-gendered',
    is_men: false,
    is_women: false,
    sport: 'Future Farmers of America',
    season: '',
    is_nongendered: true
  },
  {
    slug: 'nhs',
    gender: 'Non-gendered',
    is_men: false,
    is_women: false,
    sport: 'National Honors Society',
    season: '',
    is_nongendered: true
  }
];

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Adding new sports to sports collection');

  for (const sport of newSports) {
    await DB.collection(COLLECTION.SPORTS).updateOne(
      { slug: sport.slug },
      { $set: sport },
      { upsert: true }
    );
    // eslint-disable-next-line no-console
    console.log(`${sport.sport} added/updated successfully`);
  }

  next();
};

module.exports.down = async function down(next) {
  // eslint-disable-next-line no-console
  console.log('Removing new sports from sports collection');

  for (const sport of newSports) {
    await DB.collection(COLLECTION.SPORTS).deleteOne({
      slug: sport.slug
    });
    // eslint-disable-next-line no-console
    console.log(`${sport.sport} removed`);
  }

  next();
};
