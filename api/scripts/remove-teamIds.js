/* eslint-disable no-await-in-loop */
const {
  DB
} = require('../migrations/lib');

module.exports = async () => {
  // eslint-disable-next-line no-restricted-syntax
  await DB.collection('performers').updateMany(
    {},
    { $unset: { teamIds: '', teamManageIds: '' } }
  );
};
