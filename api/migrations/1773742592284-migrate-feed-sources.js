const { Types } = require('mongoose');
const { DB, COLLECTION } = require('./lib');

/* eslint-disable no-console, no-restricted-syntax */
module.exports.up = async function up(next) {
  try {
    console.log('Migrating FeedSource...');
    // Set all feeds to isAllTeam: true
    await DB.collection(COLLECTION.FEEDS).updateMany({}, { $set: { isAllTeam: true } });
    const feeds = await DB.collection(COLLECTION.FEEDS).find({}).toArray();
    console.log(`Found ${feeds.length} feeds to migrate.`);

    const feedSources = [];

    // Helper to get unique IDs as strings
    const toUniqueStrings = (arr) => [...new Set((arr || []).filter((id) => !!id).map((id) => id.toString()))];

    /* eslint-disable no-await-in-loop */
    for (const feed of feeds) {
      // 1. Get athlete (performer)
      const athlete = await DB.collection(COLLECTION.PERFORMER).findOne({ _id: feed.fromSourceId });

      // 2. Get moderation status
      const moderation = await DB.collection(COLLECTION.MODERATION).findOne({
        objectId: feed._id,
        objectType: 'feed'
      }, { sort: { createdAt: -1 } });

      const moderationStatus = moderation ? moderation.status : feed.status;

      // 3. Determine all team sources
      // If isAllTeam is true, we take all teams the athlete is associated with
      const athleteTeams = toUniqueStrings([...(athlete?.teamIds || []), ...(athlete?.teamManageIds || [])]);
      const feedTeams = toUniqueStrings(feed.teamIds || []);
      const allUniqueTeams = [...new Set([...athleteTeams, ...feedTeams])];

      // 4. Create performer source
      feedSources.push({
        feedId: feed._id,
        sourceId: feed.fromSourceId,
        sourceType: 'performer',
        moderationStatus,
        isPinned: !!feed.isPinned,
        pinnedAt: feed.pinnedAt || null,
        createdAt: feed.createdAt || new Date()
      });

      // 5. Create team sources
      for (const teamId of allUniqueTeams) {
        const pinnedOnItem = (feed.pinnedOn || []).find((p) => p.teamId.toString() === teamId);

        feedSources.push({
          feedId: feed._id,
          sourceId: new Types.ObjectId(teamId),
          sourceType: 'team',
          moderationStatus,
          isPinned: !!pinnedOnItem,
          pinnedAt: pinnedOnItem ? pinnedOnItem.pinnedAt : null,
          createdAt: feed.createdAt || new Date()
        });
      }
    }

    if (feedSources.length > 0) {
      // Standardizing sourceId to ObjectId if it's not already
      const finalizedSources = feedSources.map((s) => ({
        ...s,
        sourceId: typeof s.sourceId === 'string' ? new Types.ObjectId(s.sourceId) : s.sourceId
      }));

      await DB.collection(COLLECTION.FEED_SOURCES).insertMany(finalizedSources);
      console.log(`Successfully created ${finalizedSources.length} FeedSource documents.`);

      const athleteSourceCount = finalizedSources.filter((s) => s.sourceType === 'performer').length;
      if (athleteSourceCount !== feeds.length) {
        console.warn(`Warning: Performer source count (${athleteSourceCount}) does not match feed count (${feeds.length})`);
      }
    } else {
      console.log('No feed sources to migrate.');
    }

    console.log('FeedSource migration done');
    next();
  } catch (e) {
    console.error('Error during FeedSource migration:', e);
    next(e);
  }
};

module.exports.down = function down(next) {
  next();
};
