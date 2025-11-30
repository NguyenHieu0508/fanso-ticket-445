/* eslint-disable no-await-in-loop */
const { DB } = require('../migrations/lib');

module.exports = async () => {
  const performers = await DB.collection('performers').find({
    stripeCurrentlyDue: { $exists: true, $ne: [] }
  }).toArray();

  // eslint-disable-next-line no-restricted-syntax
  for (const performer of performers) {
    await DB.collection('stripeconnectaccounts').updateOne(
      { sourceId: performer._id, type: 'performer_account', accountId: performer.stripeAccountId },
      {
        $set: { currentlyDue: performer.stripeCurrentlyDue }
      },
      { upsert: false } // đổi thành true nếu muốn tạo mới record
    );
  }
};
