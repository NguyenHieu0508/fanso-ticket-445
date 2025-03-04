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
          $let: {
            vars: {
              edu: '$education',
              school: '$schoolName'
            },
            in: {
              $cond: {
                if: { $eq: ['$$edu', 'other'] },
                then: 'Other',
                else: {
                  $cond: {
                    if: { $gt: [{ $strLenCP: { $ifNull: ['$$school', ''] } }, 0] },
                    then: 'High School',
                    else: {
                      $cond: {
                        if: { $and: [{ $gt: [{ $strLenCP: { $ifNull: ['$$edu', ''] } }, 0] }, { $ne: ['$$edu', 'other'] }] },
                        then: 'College',
                        else: null
                      }
                    }
                  }
                }
              }
            }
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
