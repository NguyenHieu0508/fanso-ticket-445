const {
  DB
} = require('./lib');

module.exports.up = async function up(next) {
  await DB.collection('teams').updateMany({
  }, {
    $rename: {
      managerBankAccountId: 'creatorId'
    }
  });
  next();
};

module.exports.down = function down(next) {
  next();
};
