# Deployment Checklist: Stripe Connect Enhancements (andrew-v1-fixes)

**Branch:** `andrew-v1-fixes`
**Base:** `master`
**Date Generated:** 2026-01-25

## Summary of Changes

This deployment introduces critical Stripe Connect enhancements:

1. **Webhook Signature Verification** - Security hardening for Stripe webhooks
2. **Status Tracking** - New `stripeStatus` field on performers and teams
3. **Distributed Locking** - Prevents duplicate Stripe account creation
4. **Migration Scripts** - Backfills existing data with status values
5. **Failure Logging** - New `stripe_connect_failures` collection for debugging
6. **Payment Blocking** - Validates Stripe account status before payments

---

## 1. Data Invariants

These conditions MUST remain true before and after deployment:

- [ ] All existing performers with `stripeConnected: true` should have `stripeStatus: 'active'`
- [ ] All existing performers with `stripeAccountId` but `stripeConnected: false` should have `stripeStatus` of `pending_setup` or `restricted`
- [ ] All existing performers WITHOUT `stripeAccountId` should have `stripeStatus: 'none'`
- [ ] Same logic applies to teams (isStripeConnected -> stripeStatus mapping)
- [ ] No records should have NULL in both `stripeAccountId` AND `stripeStatus` after migration
- [ ] Count of active StripeConnectAccount records should remain unchanged
- [ ] No duplicate Stripe accounts should exist per performer/team

---

## 2. Pre-Deploy Audits (Read-Only MongoDB Queries)

Run these queries BEFORE deployment and SAVE the results for comparison.

### 2.1 Baseline Counts

```javascript
// MongoDB Shell / Compass

// Performer baseline counts
db.performers.aggregate([
  { $group: { _id: { stripeConnected: "$stripeConnected", hasAccountId: { $cond: [{ $ifNull: ["$stripeAccountId", false] }, true, false] } }, count: { $sum: 1 } } },
  { $sort: { "_id.stripeConnected": -1 } }
]);

// Team baseline counts
db.teams.aggregate([
  { $group: { _id: { isStripeConnected: "$isStripeConnected", hasAccountId: { $cond: [{ $ifNull: ["$stripeAccountId", false] }, true, false] } }, count: { $sum: 1 } } },
  { $sort: { "_id.isStripeConnected": -1 } }
]);

// StripeConnectAccount status distribution
db.stripeconnectaccounts.aggregate([
  { $group: { _id: "$status", count: { $sum: 1 } } },
  { $sort: { count: -1 } }
]);
```

**Record Expected Values:**

| Collection | Metric | Expected Value |
|------------|--------|----------------|
| performers | Total count | _____ |
| performers | With stripeConnected: true | _____ |
| performers | With stripeAccountId (non-null) | _____ |
| teams | Total count | _____ |
| teams | With isStripeConnected: true | _____ |
| teams | With stripeAccountId (non-null) | _____ |
| stripeconnectaccounts | Total count | _____ |
| stripeconnectaccounts | status: active | _____ |
| stripeconnectaccounts | status: restricted | _____ |
| stripeconnectaccounts | status: pending | _____ |

### 2.2 Check for Existing stripeStatus Fields

```javascript
// Ensure migration hasn't already run (should return 0)
db.performers.countDocuments({ stripeStatus: { $exists: true } });
db.teams.countDocuments({ stripeStatus: { $exists: true } });
```

**Expected:** Both queries return `0` (no stripeStatus fields exist yet)

### 2.3 Identify Potential Issues

```javascript
// Performers with stripeAccountId but missing from stripeconnectaccounts
db.performers.aggregate([
  { $match: { stripeAccountId: { $exists: true, $ne: null, $ne: "" } } },
  { $lookup: {
      from: "stripeconnectaccounts",
      localField: "stripeAccountId",
      foreignField: "accountId",
      as: "connectAccount"
  }},
  { $match: { connectAccount: { $size: 0 } } },
  { $project: { _id: 1, username: 1, stripeAccountId: 1, stripeConnected: 1 } }
]).toArray();

// Same for teams
db.teams.aggregate([
  { $match: { stripeAccountId: { $exists: true, $ne: null, $ne: "" } } },
  { $lookup: {
      from: "stripeconnectaccounts",
      localField: "stripeAccountId",
      foreignField: "accountId",
      as: "connectAccount"
  }},
  { $match: { connectAccount: { $size: 0 } } },
  { $project: { _id: 1, name: 1, stripeAccountId: 1, isStripeConnected: 1 } }
]).toArray();
```

**Expected:** Empty arrays (all performers/teams with stripeAccountId have matching connect accounts)

**If Not Empty:** Document these records - they will get `pending_setup` status by default

### 2.4 Duplicate Account Check

```javascript
// Check for duplicate stripeAccountIds in performers
db.performers.aggregate([
  { $match: { stripeAccountId: { $exists: true, $ne: null, $ne: "" } } },
  { $group: { _id: "$stripeAccountId", count: { $sum: 1 }, performers: { $push: "$_id" } } },
  { $match: { count: { $gt: 1 } } }
]).toArray();

// Check for duplicate accountIds in stripeconnectaccounts
db.stripeconnectaccounts.aggregate([
  { $group: { _id: "$accountId", count: { $sum: 1 }, ids: { $push: "$_id" } } },
  { $match: { count: { $gt: 1 } } }
]).toArray();
```

**Expected:** Empty arrays (no duplicates)

**If Not Empty:** STOP - Manual cleanup required before deployment

---

## 3. Environment Configuration

### 3.1 Required Settings (BEFORE Deploy)

Add these settings to the database settings collection:

```javascript
// Add Stripe Webhook Endpoint Secret
db.settings.insertOne({
  key: "stripeEndpointSecret",
  value: "whsec_YOUR_WEBHOOK_SECRET_HERE",  // Get from Stripe Dashboard
  name: "Stripe Webhook Endpoint Secret",
  description: "Secret for verifying Stripe webhook signatures",
  group: "payment",
  public: false,
  type: "text",
  editable: true
});

// Optional: Email filtering setting
db.settings.updateOne(
  { key: "stripeAdminCcAllEmails" },
  { $setOnInsert: {
      key: "stripeAdminCcAllEmails",
      value: false,
      name: "CC Admin on All Stripe Emails",
      description: "Send copies of all Stripe-related emails to admin",
      group: "payment",
      public: false,
      type: "boolean",
      editable: true
  }},
  { upsert: true }
);
```

**CRITICAL:** The `stripeEndpointSecret` MUST be set before webhooks will work in production.

### 3.2 Get Webhook Secret from Stripe

1. Go to Stripe Dashboard -> Developers -> Webhooks
2. Select your webhook endpoint (or create one pointing to `/payment/stripe/callhook`)
3. Click "Reveal" under "Signing secret"
4. Copy the `whsec_...` value

---

## 4. Migration/Backfill Steps

### 4.1 Step Order Overview

| Step | Description | Estimated Runtime | Batching | Reversible |
|------|-------------|-------------------|----------|------------|
| 1 | Deploy API code | 2-5 min | N/A | Yes (rollback deploy) |
| 2 | Add database indexes | 1-5 min | Background | Yes (drop indexes) |
| 3 | Run status migration | 2-10 min | Per-record | Yes (rollback script) |
| 4 | Deploy frontend code | 2-5 min | N/A | Yes (rollback deploy) |
| 5 | Verify webhook signature | Instant | N/A | N/A |

### 4.2 Step 1: Deploy API Code

```bash
# On deployment server
cd /path/to/booster/api
git fetch origin
git checkout andrew-v1-fixes
pnpm install
pnpm run build
# Restart API service (PM2, systemd, etc.)
pm2 restart api
```

### 4.3 Step 2: Add Database Indexes (Run from API directory)

```bash
cd /path/to/booster/api
npx ts-node scripts/add-stripe-indexes.ts
```

**Expected Output:**
```
Adding Stripe-related indexes...
Connecting to MongoDB: mongodb://...
Creating indexes (this may take a while for large collections)...
[check marks] Created index: performers.stripeStatus
[check marks] Created index: performers.(stripeStatus,stripeAccountId)
[check marks] Created index: teams.stripeStatus
[check marks] Created index: stripeconnectaccounts.status
[check marks] Created index: stripeconnectaccounts.(status,sourceId)
[check marks] All indexes created successfully
```

### 4.4 Step 3: Run Status Migration

**Pre-Migration Backup (RECOMMENDED):**
```bash
# Create backup of affected collections
mongodump --uri="mongodb://..." --collection=performers --out=/backup/pre-stripe-migration
mongodump --uri="mongodb://..." --collection=teams --out=/backup/pre-stripe-migration
mongodump --uri="mongodb://..." --collection=stripeconnectaccounts --out=/backup/pre-stripe-migration
```

**Run Migration:**
```bash
cd /path/to/booster/api
npx ts-node scripts/migrate-stripe-status.ts
```

**Expected Output:**
```
Starting Stripe status migration...
Connecting to MongoDB: mongodb://...

1. Migrating StripeConnectAccount collection...
[check marks] Updated X accounts from 'pending' to 'pending_setup'
[check marks] Updated Y accounts with no status

2. Migrating Performer collection...
  2a. Looking up actual status for performers with Stripe accounts...
  Found N performers with Stripe accounts to migrate
  [check marks] Updated N performers with actual status from connect accounts
  2b. Setting status to "none" for performers without Stripe accounts...
  [check marks] Updated M performers to 'none' status

3. Migrating Team collection...
  3a. Looking up actual status for teams with Stripe accounts...
  Found P teams with Stripe accounts to migrate
  [check marks] Updated P teams with actual status from connect accounts
  3b. Setting status to "none" for teams without Stripe accounts...
  [check marks] Updated Q teams to 'none' status

4. Verification...
Performer status distribution: [{ _id: 'none', count: X }, { _id: 'active', count: Y }, ...]
Team status distribution: [{ _id: 'none', count: X }, { _id: 'active', count: Y }, ...]
Connect account status distribution: [{ _id: 'active', count: X }, ...]

5. Checking for status mismatches...
[check marks] No status mismatches found

[check marks] Migration complete!
```

### 4.5 Step 4: Deploy Frontend Code

```bash
# Admin dashboard
cd /path/to/booster/admin
git checkout andrew-v1-fixes
pnpm install
pnpm run build
pm2 restart admin

# User frontend
cd /path/to/booster/user
git checkout andrew-v1-fixes
pnpm install
pnpm run build
pm2 restart user
```

---

## 5. Post-Deploy Verification (Within 5 Minutes)

### 5.1 Database Verification Queries

```javascript
// Verify all performers have stripeStatus
db.performers.countDocuments({ stripeStatus: { $exists: false } });
// Expected: 0

// Verify all teams have stripeStatus
db.teams.countDocuments({ stripeStatus: { $exists: false } });
// Expected: 0

// Verify stripeStatus distribution matches pre-deploy expectations
db.performers.aggregate([
  { $group: { _id: "$stripeStatus", count: { $sum: 1 } } },
  { $sort: { count: -1 } }
]).toArray();

db.teams.aggregate([
  { $group: { _id: "$stripeStatus", count: { $sum: 1 } } },
  { $sort: { count: -1 } }
]).toArray();

// Verify status consistency between performers and connect accounts
db.performers.aggregate([
  { $match: { stripeAccountId: { $exists: true, $ne: null, $ne: "" } } },
  { $lookup: {
      from: "stripeconnectaccounts",
      localField: "stripeAccountId",
      foreignField: "accountId",
      as: "ca"
  }},
  { $unwind: { path: "$ca", preserveNullAndEmptyArrays: true } },
  { $match: {
      "ca.status": { $exists: true },
      $expr: { $ne: ["$stripeStatus", "$ca.status"] }
  }},
  { $project: { _id: 1, username: 1, stripeStatus: 1, caStatus: "$ca.status" } }
]).toArray();
// Expected: Empty array (no mismatches)

// Check for any 'pending' status (should all be 'pending_setup' now)
db.stripeconnectaccounts.countDocuments({ status: "pending" });
// Expected: 0
```

### 5.2 Verify Count Consistency

Compare with pre-deploy baseline:

| Metric | Pre-Deploy | Post-Deploy | Match? |
|--------|------------|-------------|--------|
| Total performers | _____ | _____ | [ ] |
| Performers with stripeConnected: true | _____ | stripeStatus: 'active' count | [ ] |
| Total teams | _____ | _____ | [ ] |
| Teams with isStripeConnected: true | _____ | stripeStatus: 'active' count | [ ] |
| Total stripeconnectaccounts | _____ | _____ | [ ] |

### 5.3 API Health Checks

```bash
# Check API is responding
curl -X GET https://api.yoursite.com/health

# Check Stripe webhook endpoint is accessible
curl -X POST https://api.yoursite.com/payment/stripe/callhook \
  -H "Content-Type: application/json" \
  -d '{"type": "test"}'
# Expected: 403 Forbidden (signature verification failed) - This is CORRECT behavior
```

### 5.4 Console Verification

```javascript
// Connect to API console (if available) or run in API context

// Spot check: Random performer with active status
const activePerformer = await db.performers.findOne({ stripeStatus: 'active' });
console.log('Active performer:', activePerformer?.username, activePerformer?.stripeAccountId);

// Verify connect account exists
const connectAccount = await db.stripeconnectaccounts.findOne({
  accountId: activePerformer?.stripeAccountId
});
console.log('Connect account status:', connectAccount?.status, connectAccount?.payoutsEnabled);

// Should match
console.log('Status match:', activePerformer?.stripeStatus === connectAccount?.status);
```

### 5.5 Webhook Verification

**Trigger a test webhook from Stripe Dashboard:**
1. Go to Stripe Dashboard -> Developers -> Webhooks
2. Select your endpoint
3. Click "Send test webhook"
4. Select event type: `account.updated`
5. Click "Send test webhook"

**Check API Logs:**
- Should NOT see "Stripe webhook signature verification failed"
- Should see normal webhook processing

**If Signature Fails:**
1. Verify `stripeEndpointSecret` setting is correct
2. Ensure the value starts with `whsec_`
3. Check there are no extra spaces/characters

---

## 6. Rollback Plan

### 6.1 Can We Roll Back?

| Aspect | Rollback Possible? | Notes |
|--------|-------------------|-------|
| API Code | Yes | Deploy previous commit |
| Frontend Code | Yes | Deploy previous commit |
| Database Schema | Partial | New fields can be unset |
| Existing Data | Yes | Legacy fields still exist |

### 6.2 Rollback Steps

**Step 1: Rollback API**
```bash
cd /path/to/booster/api
git checkout master
pnpm install
pnpm run build
pm2 restart api
```

**Step 2: Rollback Frontend**
```bash
cd /path/to/booster/admin
git checkout master
pnpm install
pnpm run build
pm2 restart admin

cd /path/to/booster/user
git checkout master
pnpm install
pnpm run build
pm2 restart user
```

**Step 3: Rollback Database (if needed)**
```bash
cd /path/to/booster/api
npx ts-node scripts/rollback-stripe-status.ts
```

**Expected Output:**
```
Starting Stripe status rollback...
Connecting to MongoDB: mongodb://...

1. Current state before rollback...
Performer status distribution: [...]
Team status distribution: [...]

2. Rolling back Performer collection...
[check marks] Removed stripeStatus from X performers

3. Rolling back Team collection...
[check marks] Removed stripeStatus from Y teams

4. Verification after rollback...
Performers still with stripeStatus: 0
Teams still with stripeStatus: 0
[check marks] Rollback complete - all stripeStatus fields removed
```

**Note:** The rollback script removes the new `stripeStatus` and `lastStripeRequirements` fields. The legacy `stripeConnected`/`isStripeConnected` fields remain intact.

### 6.3 Restore from Backup (Nuclear Option)

If rollback script fails:
```bash
mongorestore --uri="mongodb://..." --drop /backup/pre-stripe-migration/performers.bson
mongorestore --uri="mongodb://..." --drop /backup/pre-stripe-migration/teams.bson
mongorestore --uri="mongodb://..." --drop /backup/pre-stripe-migration/stripeconnectaccounts.bson
```

---

## 7. Post-Deploy Monitoring (First 24 Hours)

### 7.1 Metrics to Watch

| Metric/Log | Alert Condition | Where to Check |
|------------|-----------------|----------------|
| API error rate | > 1% for 5 min | Application logs |
| Stripe webhook failures | Any 403/500 responses | API logs, Stripe Dashboard |
| Duplicate account errors | Any occurrence | API logs for "Account creation already in progress" |
| Payment failures | Increase from baseline | Stripe Dashboard |
| stripeStatus mismatches | > 0 | Run verification query |

### 7.2 Log Patterns to Watch

```bash
# Watch for webhook signature failures
grep "webhook signature verification failed" /var/log/api/error.log

# Watch for duplicate account creation attempts
grep "Account creation is already in progress" /var/log/api/error.log

# Watch for Stripe Connect failures
grep "logConnectFailure" /var/log/api/error.log
```

### 7.3 Verification Schedule

| Time | Action |
|------|--------|
| +15 min | Run post-deploy verification queries |
| +1 hour | Check error logs, run status mismatch query |
| +4 hours | Review Stripe Dashboard for webhook delivery |
| +24 hours | Final verification, close deployment ticket |

### 7.4 One-Hour Console Check

```javascript
// Check for any new failures logged
db.stripe_connect_failures.find({
  createdAt: { $gte: new Date(Date.now() - 60 * 60 * 1000) }
}).toArray();
// Expected: Empty or minimal entries

// Check status distribution hasn't changed unexpectedly
db.performers.aggregate([
  { $group: { _id: "$stripeStatus", count: { $sum: 1 } } }
]).toArray();

// Verify webhook events are being processed
db.stripewebhooklogs.countDocuments({
  createdAt: { $gte: new Date(Date.now() - 60 * 60 * 1000) }
});
// Should see webhook logs if Stripe events occurred
```

---

## 8. Go/No-Go Checklist Summary

### Pre-Deploy (Required)

- [ ] Run all baseline SQL/MongoDB queries and record values
- [ ] Verify no existing `stripeStatus` fields (migration hasn't run)
- [ ] Check for duplicate stripeAccountIds (must be 0)
- [ ] Confirm `stripeEndpointSecret` setting is configured
- [ ] Create database backup of performers, teams, stripeconnectaccounts
- [ ] Confirm staging/dev test passed
- [ ] Review rollback plan with team

### Deploy Steps

1. [ ] Deploy API code (commit: `andrew-v1-fixes`)
2. [ ] Run index creation script: `npx ts-node scripts/add-stripe-indexes.ts`
3. [ ] Run migration script: `npx ts-node scripts/migrate-stripe-status.ts`
4. [ ] Deploy admin frontend
5. [ ] Deploy user frontend
6. [ ] Verify webhook signature (send test from Stripe Dashboard)

### Post-Deploy (Within 5 Minutes)

- [ ] Run verification queries (no stripeStatus: null)
- [ ] Compare counts with baseline
- [ ] Check API error dashboard
- [ ] Verify webhook test succeeds
- [ ] Spot check in console (random active performer)

### Monitoring (24 Hours)

- [ ] Set up alert for webhook failures
- [ ] Check metrics at +1h
- [ ] Check metrics at +4h
- [ ] Check metrics at +24h
- [ ] Close deployment ticket

### Rollback (If Needed)

1. [ ] Deploy API rollback to master
2. [ ] Deploy frontend rollback to master
3. [ ] Run rollback script: `npx ts-node scripts/rollback-stripe-status.ts`
4. [ ] Verify with post-rollback queries
5. [ ] Document issues encountered

---

## 9. Key Code Changes Reference

### New Files

| File | Purpose |
|------|---------|
| `api/scripts/add-stripe-indexes.ts` | Creates database indexes for new fields |
| `api/scripts/migrate-stripe-status.ts` | Backfills stripeStatus for existing records |
| `api/scripts/rollback-stripe-status.ts` | Removes stripeStatus fields for rollback |
| `api/src/modules/payment/schemas/stripe-connect-failure.schema.ts` | Schema for failure logging |
| `user/src/components/stripe/stripe-status-indicator.tsx` | UI component for status display |

### Modified Schemas

| Schema | New Fields |
|--------|------------|
| `performers` | `stripeStatus`, `lastStripeRequirements` |
| `teams` | `stripeStatus`, `lastStripeRequirements` |
| `stripeconnectaccounts` | Status enum changed: `pending` -> `pending_setup` |

### Critical Service Changes

| Service | Change |
|---------|--------|
| `stripe.service.ts` | Distributed locking, failure logging, status sync |
| `webhooks.service.ts` | Signature verification, status sync to entities |
| `payment-webhook.controller.ts` | Raw body parsing for signature verification |
| `main.ts` | Middleware for raw body on webhook route |

---

## 10. Contacts & Escalation

| Role | Contact | When to Escalate |
|------|---------|------------------|
| On-call Engineer | _____ | Any deployment issues |
| Database Admin | _____ | Migration failures, data corruption |
| Stripe Support | support@stripe.com | Webhook configuration issues |

---

**Document Version:** 1.0
**Last Updated:** 2026-01-25
**Author:** Deployment Verification Agent
