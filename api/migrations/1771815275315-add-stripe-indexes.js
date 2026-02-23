const { DB } = require('./lib');

async function addStripeIndexes() {
  console.log('Adding Stripe-related indexes...');

  try {
    console.log('\nCreating indexes (this may take a while for large collections)...');

    // Performers: Index on stripeStatus for filtering
    await DB.collection('performers').createIndex(
      { stripeStatus: 1 },
      { background: true, name: 'stripeStatus_1' }
    );
    console.log('✓ Created index: performers.stripeStatus');

    // Performers: Compound index for common queries
    await DB.collection('performers').createIndex(
      { stripeStatus: 1, stripeAccountId: 1 },
      { background: true, name: 'stripeStatus_1_stripeAccountId_1' }
    );
    console.log('✓ Created index: performers.(stripeStatus,stripeAccountId)');

    // Teams: Index on stripeStatus
    await DB.collection('teams').createIndex(
      { stripeStatus: 1 },
      { background: true, name: 'stripeStatus_1' }
    );
    console.log('✓ Created index: teams.stripeStatus');

    // StripeConnectAccounts: Index on status
    await DB.collection('stripeconnectaccounts').createIndex(
      { status: 1 },
      { background: true, name: 'status_1' }
    );
    console.log('✓ Created index: stripeconnectaccounts.status');

    // StripeConnectAccounts: Compound for filtering restricted accounts
    await DB.collection('stripeconnectaccounts').createIndex(
      { status: 1, sourceId: 1 },
      { background: true, name: 'status_1_sourceId_1' }
    );
    console.log('✓ Created index: stripeconnectaccounts.(status,sourceId)');

    console.log('\n✓ All indexes created successfully');

    // List all indexes for verification
    console.log('\n=== Verification ===');

    const performerIndexes = await DB.collection('performers')
      .indexes();
    console.log('\nPerformer indexes:', performerIndexes.map((i) => i.name));

    const teamIndexes = await DB.collection('teams')
      .indexes();
    console.log('Team indexes:', teamIndexes.map((i) => i.name));

    const accountIndexes = await DB.collection('stripeconnectaccounts')
      .indexes();
    console.log('Connect account indexes:', accountIndexes.map((i) => i.name));
  } catch (error) {
    console.error('Index creation failed:', error);
    throw error;
  }
}

module.exports.up = async function up(next) {
  await addStripeIndexes();
  next();
};

module.exports.down = function down(next) {
  next();
};
