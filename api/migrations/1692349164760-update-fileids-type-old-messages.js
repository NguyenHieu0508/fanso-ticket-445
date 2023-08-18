const { DB, COLLECTION } = require('./lib');

module.exports = async () => {
  // update FileIds and Type message
  const messages = await DB.collection(COLLECTION.MESSAGES).find({}).toArray();
  if (!messages.length) return;

  await messages.reduce(async (lastPromise, message) => {
    await lastPromise;
    const details = await DB.collection(COLLECTION.MESSAGES).findOne({ _id: message._id });
    if (!details) return;

    if (message.type === 'media' || !message.fileId || message.fileIds.length > 0) return;

    await DB.collection(COLLECTION.MESSAGES).updateOne(
      { _id: details._id },
      {
        $push: {
          fileIds: message.fileId
        }
      },
      { $unset: { fileId: null } },
      {
        upsert: true
      }
    );
  }, Promise.resolve());
};
