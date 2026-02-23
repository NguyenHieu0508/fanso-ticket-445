const { DB } = require('./lib');

async function migrateStripeStatus() {
  console.log('Starting Stripe status migration...');

  try {
    // ===== MIGRATE STRIPE CONNECT ACCOUNTS FIRST =====
    // This must happen before performers/teams so we have correct statuses to lookup
    console.log('\n1. Migrating StripeConnectAccount collection...');

    // Update old 'pending' status to 'pending_setup'
    const accountResult1 = await DB.collection('stripeconnectaccounts').updateMany(
      { status: 'pending' },
      { $set: { status: 'pending_setup' } }
    );
    console.log(`✓ Updated ${accountResult1.modifiedCount} accounts from 'pending' to 'pending_setup'`);

    // Set default status for accounts without it
    const accountResult2 = await DB.collection('stripeconnectaccounts').updateMany(
      { $or: [{ status: { $exists: false } }, { status: null }, { status: '' }] },
      { $set: { status: 'pending_setup' } }
    );
    console.log(`✓ Updated ${accountResult2.modifiedCount} accounts with no status`);

    // ===== MIGRATE PERFORMERS =====
    console.log('\n2. Migrating Performer collection...');

    // Step 1: For performers WITH stripeAccountId, lookup actual status from stripeconnectaccounts
    console.log('  2a. Looking up actual status for performers with Stripe accounts...');
    const performersWithAccounts = await DB.collection('performers').aggregate([
      {
        $match: {
          stripeAccountId: { $exists: true, $nin: [null, ''] },
          stripeStatus: { $exists: false }
        }
      },
      {
        $lookup: {
          from: 'stripeconnectaccounts',
          localField: 'stripeAccountId',
          foreignField: 'accountId',
          as: 'connectAccount'
        }
      },
      { $unwind: { path: '$connectAccount', preserveNullAndEmptyArrays: true } }
    ]).toArray();

    console.log(`  Found ${performersWithAccounts.length} performers with Stripe accounts to migrate`);

    let performerUpdatedCount = 0;
    // eslint-disable-next-line no-restricted-syntax
    for (const performer of performersWithAccounts) {
      // Use actual status from connect account, or default based on stripeConnected flag
      let actualStatus;
      if (performer.connectAccount?.status) {
        actualStatus = performer.connectAccount.status;
      } else if (performer.stripeConnected === true) {
        actualStatus = 'active';
      } else {
        // Has account ID but no connect account record and not connected - likely pending_setup
        actualStatus = 'pending_setup';
      }

      // eslint-disable-next-line no-await-in-loop
      await DB.collection('performers').updateOne(
        { _id: performer._id },
        { $set: { stripeStatus: actualStatus, lastStripeRequirements: null } }
      );
      // eslint-disable-next-line no-plusplus
      performerUpdatedCount++;
    }
    console.log(`  ✓ Updated ${performerUpdatedCount} performers with actual status from connect accounts`);

    // Step 2: For performers WITHOUT stripeAccountId (or empty), set to 'none'
    console.log('  2b. Setting status to "none" for performers without Stripe accounts...');
    const performerNoneResult = await DB.collection('performers').updateMany(
      {
        stripeStatus: { $exists: false },
        $or: [
          { stripeAccountId: { $exists: false } },
          { stripeAccountId: null },
          { stripeAccountId: '' }
        ]
      },
      { $set: { stripeStatus: 'none', lastStripeRequirements: null } }
    );
    console.log(`  ✓ Updated ${performerNoneResult.modifiedCount} performers to 'none' status`);

    // ===== MIGRATE TEAMS =====
    console.log('\n3. Migrating Team collection...');

    // Step 1: For teams WITH stripeAccountId, lookup actual status from stripeconnectaccounts
    console.log('  3a. Looking up actual status for teams with Stripe accounts...');
    const teamsWithAccounts = await DB.collection('teams').aggregate([
      {
        $match: {
          stripeAccountId: { $exists: true, $nin: [null, ''] },
          stripeStatus: { $exists: false }
        }
      },
      {
        $lookup: {
          from: 'stripeconnectaccounts',
          localField: 'stripeAccountId',
          foreignField: 'accountId',
          as: 'connectAccount'
        }
      },
      { $unwind: { path: '$connectAccount', preserveNullAndEmptyArrays: true } }
    ]).toArray();

    console.log(`  Found ${teamsWithAccounts.length} teams with Stripe accounts to migrate`);

    let teamUpdatedCount = 0;
    // eslint-disable-next-line no-restricted-syntax
    for (const team of teamsWithAccounts) {
      // Use actual status from connect account, or default based on isStripeConnected flag
      let actualStatus;
      if (team.connectAccount?.status) {
        actualStatus = team.connectAccount.status;
      } else if (team.isStripeConnected === true) {
        actualStatus = 'active';
      } else {
        // Has account ID but no connect account record and not connected - likely pending_setup
        actualStatus = 'pending_setup';
      }

      // eslint-disable-next-line no-await-in-loop
      await DB.collection('teams').updateOne(
        { _id: team._id },
        { $set: { stripeStatus: actualStatus, lastStripeRequirements: null } }
      );
      // eslint-disable-next-line no-plusplus
      teamUpdatedCount++;
    }
    console.log(`  ✓ Updated ${teamUpdatedCount} teams with actual status from connect accounts`);

    // Step 2: For teams WITHOUT stripeAccountId (or empty), set to 'none'
    console.log('  3b. Setting status to "none" for teams without Stripe accounts...');
    const teamNoneResult = await DB.collection('teams').updateMany(
      {
        stripeStatus: { $exists: false },
        $or: [
          { stripeAccountId: { $exists: false } },
          { stripeAccountId: null },
          { stripeAccountId: '' }
        ]
      },
      { $set: { stripeStatus: 'none', lastStripeRequirements: null } }
    );
    console.log(`  ✓ Updated ${teamNoneResult.modifiedCount} teams to 'none' status`);

    // ===== VERIFICATION =====
    console.log('\n4. Verification...');

    const performerStats = await DB.collection('performers').aggregate([
      { $group: { _id: '$stripeStatus', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]).toArray();
    console.log('Performer status distribution:', performerStats);

    const teamStats = await DB.collection('teams').aggregate([
      { $group: { _id: '$stripeStatus', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]).toArray();
    console.log('Team status distribution:', teamStats);

    const accountStats = await DB.collection('stripeconnectaccounts').aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]).toArray();
    console.log('Connect account status distribution:', accountStats);

    // Verify no mismatches
    console.log('\n5. Checking for status mismatches...');
    const mismatches = await DB.collection('performers').aggregate([
      { $match: { stripeAccountId: { $exists: true, $nin: [null, ''] } } },
      {
        $lookup: {
          from: 'stripeconnectaccounts',
          localField: 'stripeAccountId',
          foreignField: 'accountId',
          as: 'ca'
        }
      },
      { $unwind: { path: '$ca', preserveNullAndEmptyArrays: true } },
      {
        $match: {
          'ca.status': { $exists: true },
          $expr: { $ne: ['$stripeStatus', '$ca.status'] }
        }
      },
      { $project: { _id: 1, stripeStatus: 1, caStatus: '$ca.status' } }
    ]).toArray();

    if (mismatches.length > 0) {
      console.warn(`⚠ Found ${mismatches.length} performers with status mismatches:`, mismatches.slice(0, 5));
    } else {
      console.log('✓ No status mismatches found');
    }

    console.log('\n✓ Migration complete!');
  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  }
}

module.exports.up = async function up(next) {
  await migrateStripeStatus();
  next();
};

module.exports.down = function down(next) {
  next();
};
