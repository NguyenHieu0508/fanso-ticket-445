const {
  DB
} = require('./lib');

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Update performers');
  const performers = await DB.collection('performers').find({}).toArray();

  // eslint-disable-next-line no-restricted-syntax
  for (const performer of performers) {
    let educationType = null;
    if (performer.education === 'other') {
      educationType = 'Other';
    } else if (performer.education && performer.education !== 'other') {
      educationType = 'College';
    } else if (performer.schoolName) {
      educationType = 'High School';
    }
    // eslint-disable-next-line no-await-in-loop
    await DB.collection('performers').updateOne(
      { _id: performer._id },
      { $set: { educationType } }
    );
  }

  // eslint-disable-next-line no-console
  console.log('Update performers  done');
  next();
};

module.exports.down = function down(next) {
  next();
};
