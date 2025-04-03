const mongoose = require('mongoose');
const { DB } = require('./lib');

module.exports.up = async function up(next) {
  const teams = await DB.collection('teams').find({}).toArray();

  teams.forEach((team) => {
    const updatedMemberIds = team?.memberIds?.map((id) => new mongoose.Types.ObjectId(id)) || [];
    const updatedVirtualMemberIds = team?.virtualMemberIds?.map((id) => new mongoose.Types.ObjectId(id)) || [];
    const updatedOwnersIds = team?.owners?.map((id) => new mongoose.Types.ObjectId(id)) || [];

    DB.collection('teams').updateOne(
      { _id: team._id },
      { $set: { memberIds: updatedMemberIds, virtualMemberIds: updatedVirtualMemberIds, owners: updatedOwnersIds } }
    );
  });
  next();
};

module.exports.down = async function down(next) {
  next();
};
