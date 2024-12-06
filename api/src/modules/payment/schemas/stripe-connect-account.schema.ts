import { Schema } from 'mongoose';

export const StripeConnectAccountSchema = new Schema({
  // user, model, etc...
  source: {
    type: String,
    index: true
  },
  sourceId: {
    type: Schema.Types.ObjectId,
    index: true
  },
  accountId: {
    type: String
  },
  payoutsEnabled: {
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
    default: 'individual'
  },
  teamId: {
    type: Schema.Types.ObjectId
  },
  balance: {
    type: Number
  },
  status: {
    type: String,
    default: 'pending'
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});
