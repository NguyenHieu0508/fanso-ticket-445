import { connect, connection } from 'mongoose';
import { config } from 'dotenv';

config();

async function migrateStripeStatus() {
  console.log('Starting Stripe status migration...');
  console.log('Connecting to MongoDB:', process.env.MONGO_URI);

  await connect(process.env.MONGO_URI);

  try {
    // ===== MIGRATE PERFORMERS =====
    console.log('\n1. Migrating Performer collection...');

    // Set stripeStatus based on current stripeConnected value
    const performerResult = await connection.db.collection('performers').updateMany(
      { stripeStatus: { $exists: false } },
      [
        {
          $set: {
            stripeStatus: {
              $cond: {
                // If stripeConnected is true, assume active
                if: { $eq: ['$stripeConnected', true] },
                then: 'active',
                else: {
                  $cond: {
                    // If has stripeAccountId but not connected, assume restricted
                    if: { $ne: ['$stripeAccountId', null] },
                    then: 'restricted',
                    // Otherwise, no account
                    else: 'none'
                  }
                }
              }
            },
            lastStripeRequirements: null
          }
        }
      ]
    );
    console.log(`✓ Updated ${performerResult.modifiedCount} performers`);

    // ===== MIGRATE TEAMS =====
    console.log('\n2. Migrating Team collection...');

    const teamResult = await connection.db.collection('teams').updateMany(
      { stripeStatus: { $exists: false } },
      [
        {
          $set: {
            stripeStatus: {
              $cond: {
                if: { $eq: ['$isStripeConnected', true] },
                then: 'active',
                else: {
                  $cond: {
                    if: { $ne: ['$stripeAccountId', null] },
                    then: 'restricted',
                    else: 'none'
                  }
                }
              }
            },
            lastStripeRequirements: null
          }
        }
      ]
    );
    console.log(`✓ Updated ${teamResult.modifiedCount} teams`);

    // ===== MIGRATE STRIPE CONNECT ACCOUNTS =====
    console.log('\n3. Migrating StripeConnectAccount collection...');

    // Update old 'pending' status to 'pending_setup'
    const accountResult1 = await connection.db.collection('stripeconnectaccounts').updateMany(
      { status: 'pending' },
      { $set: { status: 'pending_setup' } }
    );
    console.log(`✓ Updated ${accountResult1.modifiedCount} accounts from 'pending' to 'pending_setup'`);

    // Set default status for accounts without it
    const accountResult2 = await connection.db.collection('stripeconnectaccounts').updateMany(
      { $or: [{ status: { $exists: false } }, { status: null }, { status: '' }] },
      { $set: { status: 'pending_setup' } }
    );
    console.log(`✓ Updated ${accountResult2.modifiedCount} accounts with no status`);

    // ===== VERIFICATION =====
    console.log('\n4. Verification...');

    const performerStats = await connection.db.collection('performers').aggregate([
      { $group: { _id: '$stripeStatus', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]).toArray();
    console.log('Performer status distribution:', performerStats);

    const teamStats = await connection.db.collection('teams').aggregate([
      { $group: { _id: '$stripeStatus', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]).toArray();
    console.log('Team status distribution:', teamStats);

    const accountStats = await connection.db.collection('stripeconnectaccounts').aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]).toArray();
    console.log('Connect account status distribution:', accountStats);

    console.log('\n✓ Migration complete!');

  } catch (error) {
    console.error('Migration failed:', error);
    throw error;
  } finally {
    await connection.close();
  }
}

// Run migration
migrateStripeStatus()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
