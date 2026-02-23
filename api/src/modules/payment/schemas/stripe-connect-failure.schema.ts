import { Schema } from 'mongoose';

export const StripeConnectFailureSchema = new Schema({
  // Identifiers
  performerId: { type: Schema.Types.ObjectId, index: true },
  teamId: { type: Schema.Types.ObjectId, index: true },
  userId: { type: Schema.Types.ObjectId, index: true }, // User who initiated

  // Stripe details (if partial creation)
  stripeAccountId: { type: String, index: true, sparse: true },
  accountType: { type: String, enum: ['individual', 'business', 'non_profit'] },

  // Failure information
  failureStage: {
    type: String,
    enum: ['stripe_create', 'db_save', 'stripe_rollback', 'db_rollback'],
    index: true
  },
  failureReason: { type: String },
  errorCode: { type: String },
  errorMessage: { type: String },

  // Request context (sanitized - no sensitive data)
  requestPayload: { type: Schema.Types.Mixed },

  // Stripe error response
  stripeError: { type: Schema.Types.Mixed },

  // Rollback tracking
  rollbackStatus: {
    type: String,
    enum: ['not_needed', 'pending', 'completed', 'failed'],
    default: 'not_needed'
  },
  rollbackError: { type: String },

  // Timestamps
  createdAt: { type: Date, default: Date.now, index: true }
}, {
  collection: 'stripe_connect_failures'
});

// Compound indexes for common queries
StripeConnectFailureSchema.index({ performerId: 1, createdAt: -1 });
StripeConnectFailureSchema.index({ teamId: 1, createdAt: -1 });
StripeConnectFailureSchema.index({ failureStage: 1, createdAt: -1 });
