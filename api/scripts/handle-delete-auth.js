/* eslint-disable no-await-in-loop */
const {
  DB
} = require('../migrations/lib');
const mongoose = require('mongoose');

const toObjectId = (id) => new mongoose.Types.ObjectId(id);

module.exports = async () => {
  const auths = await DB.collection('auth').find({}).toArray();
  await auths.reduce(async(lp, auth) => {
    const id = toObjectId(auth.sourceId)
    if (source === 'user') {
      const user = await DB.collection('users').findById(toObjectId(id));
      if (!user) {
        await DB.collection('auth').deleteOne({ _id: id })
      }
    }
    if (source === 'performer') {
      const performer = await DB.collection('performers').findById(toObjectId(id))
      if (!performer) {
        await DB.collection('auth').deleteOne({ _id: id })
      }
    }
  }, Promise.resolve())
};
