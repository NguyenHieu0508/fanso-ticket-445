import { connect, connection } from 'mongoose';
import { config } from 'dotenv';

config();

async function rollbackStripeStatus() {
  console.log('Starting Stripe status rollback...');
  const mongoHost = process.env.MONGO_URI?.replace(/\/\/[^@]+@/, '//***:***@');
  console.log('Connecting to MongoDB:', mongoHost);

  await connect(process.env.MONGO_URI);

  try {
    // ===== SHOW CURRENT STATE =====
    console.log('\n1. Current state before rollback...');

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

    // ===== ROLLBACK PERFORMERS =====
    console.log('\n2. Rolling back Performer collection...');

    const performerResult = await connection.db.collection('performers').updateMany(
      { stripeStatus: { $exists: true } },
      { $unset: { stripeStatus: '', lastStripeRequirements: '' } }
    );
    console.log(`✓ Removed stripeStatus from ${performerResult.modifiedCount} performers`);

    // ===== ROLLBACK TEAMS =====
    console.log('\n3. Rolling back Team collection...');

    const teamResult = await connection.db.collection('teams').updateMany(
      { stripeStatus: { $exists: true } },
      { $unset: { stripeStatus: '', lastStripeRequirements: '' } }
    );
    console.log(`✓ Removed stripeStatus from ${teamResult.modifiedCount} teams`);

    // ===== ROLLBACK CONNECT ACCOUNTS =====
    console.log('\n4. Rolling back StripeConnectAccount collection...');
    const accountResult = await connection.db.collection('stripeconnectaccounts').updateMany(
      { status: 'pending_setup' },
      { $set: { status: 'pending' } }
    );
    console.log(`✓ Reverted ${accountResult.modifiedCount} accounts from 'pending_setup' to 'pending'`);

    // ===== CLEAN UP PHANTOM FIELDS =====
    console.log('\n5. Removing phantom stripeCurrentlyDue field...');
    const phantomPerformers = await connection.db.collection('performers').updateMany(
      { stripeCurrentlyDue: { $exists: true } },
      { $unset: { stripeCurrentlyDue: '' } }
    );
    console.log(`✓ Removed stripeCurrentlyDue from ${phantomPerformers.modifiedCount} performers`);

    const phantomTeams = await connection.db.collection('teams').updateMany(
      { stripeCurrentlyDue: { $exists: true } },
      { $unset: { stripeCurrentlyDue: '' } }
    );
    console.log(`✓ Removed stripeCurrentlyDue from ${phantomTeams.modifiedCount} teams`);

    // ===== VERIFICATION =====
    console.log('\n6. Verification after rollback...');

    const performerCheck = await connection.db.collection('performers').countDocuments({
      stripeStatus: { $exists: true }
    });
    console.log(`Performers still with stripeStatus: ${performerCheck}`);

    const teamCheck = await connection.db.collection('teams').countDocuments({
      stripeStatus: { $exists: true }
    });
    console.log(`Teams still with stripeStatus: ${teamCheck}`);

    if (performerCheck === 0 && teamCheck === 0) {
      console.log('✓ Rollback complete - all stripeStatus fields removed');
    } else {
      console.warn('⚠ Some records still have stripeStatus field');
    }

  } catch (error) {
    console.error('Rollback failed:', error);
    throw error;
  } finally {
    await connection.close();
  }
}

// Run rollback
rollbackStripeStatus()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
