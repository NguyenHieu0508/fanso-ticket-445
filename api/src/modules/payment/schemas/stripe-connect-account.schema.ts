import { Schema } from 'mongoose';

export const StripeConnectAccountSchema = new Schema({
  source: {
    type: String
  },
  sourceId: {
    type: Schema.Types.ObjectId,
    index: true
  },
  accountId: {
    type: String,
    index: true,
    unique: true,
    sparse: true
  },
  payoutsEnabled: {
    type: Boolean,
    default: false
  },
  chargesEnabled: {
    type: Boolean,
    default: false
  },
  detailsSubmitted: {
    type: Boolean,
    default: false
  },
  accountToken: {
    type: String
  },
  taxCode: {
    type: String
  },
  taxHeadOffice: {
    type: Schema.Types.Mixed
  },
  metaData: {
    type: Schema.Types.Mixed
  },
  type: {
    type: String,
    default: 'performer_account'
  },
  business_type: {
    type: String,
    default: 'individual'
  },
  teamId: {
    type: Schema.Types.ObjectId,
    index: true
  },
  balance: {
    type: Number
  },
  currentlyDue: [
    {
      type: String,
      _id: false
    }
  ],
  currentlyDueUpdatedDay: { type: Date, default: Date.now },
  status: {
    type: String,
    enum: ['creating', 'pending_setup', 'active', 'restricted', 'rejected', 'closed'],
    default: 'pending_setup',
    index: true
  },
  closedAt: { type: Date },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});
