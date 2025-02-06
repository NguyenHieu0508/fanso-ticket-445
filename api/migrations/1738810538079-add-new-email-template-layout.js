const { readFileSync } = require('fs');
const { join } = require('path');
const { DB, COLLECTION } = require('./lib');

const TEMPLATE_DIR = join(__dirname, '..', 'templates', 'emails');
module.exports.up = async function up(next) {
  // layout file
  const boosterLayout = await DB.collection(COLLECTION.EMAIL_TEMPLATE).findOne({
    key: 'layouts/booster'
  });
  if (!boosterLayout) {
    const layoutFile = readFileSync(join(TEMPLATE_DIR, 'layouts/booster.html')).toString();
    await DB.collection(COLLECTION.EMAIL_TEMPLATE).insertOne({
      key: 'layouts/booster',
      content: layoutFile,
      name: 'Booster layout',
      description: 'Booster layout, template content will be replaced by [[BODY]]',
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }

  next();
};

module.exports.down = function down(next) {
  next();
};
