const {
  DB
} = require('./lib');

module.exports.up = async function up(next) {
  // eslint-disable-next-line no-console
  console.log('Update performers');

  await DB.collection('performers').updateMany({}, [
    {
      $set: {
        educationType: {
          $switch: {
            branches: [
              {
                case: { $eq: ['$education', 'other'] },
                then: 'Other'
              },
              {
                case: { $and: [{ $gt: [{ $strLenCP: { $ifNull: ['$education', ''] } }, 0] }, { $ne: ['$education', 'other'] }] },
                then: 'College'
              },
              {
                case: { $gt: [{ $strLenCP: { $ifNull: ['$schoolName', ''] } }, 0] },
                then: 'High School'
              }
            ],
            default: null
          }
        }
      }
    }
  ]);

  // eslint-disable-next-line no-console
  console.log('Update performers  done');
  next();
};

module.exports.down = function down(next) {
  next();
};
