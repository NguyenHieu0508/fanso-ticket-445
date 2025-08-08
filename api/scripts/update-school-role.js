/* eslint-disable no-await-in-loop */
const {
  DB
} = require('../migrations/lib');

module.exports = async () => {
  const teamRoles = await DB.collection('teamroles').find({}).toArray();

  // eslint-disable-next-line no-restricted-syntax
  for (const teamRole of teamRoles) {
    await DB.collection('performers').updateOne(
      { _id: teamRole.userId },
      { $addToSet: { schoolRoles: teamRole.role } }
    );
  }
  // eslint-disable-next-line no-console
  console.log('Update school roles successfully');
};
