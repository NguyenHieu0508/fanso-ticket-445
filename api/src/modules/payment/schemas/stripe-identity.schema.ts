import { Schema } from 'mongoose';

export const StripeIdentitySchema = new Schema({
  // user, model, etc...
  source: {
    type: String,
    index: true
  },
  sourceId: {
    type: Schema.Types.ObjectId,
    index: true
  },
  identityId: {
    type: String
  },
  url: {
    type: String
  },
  metaData: {
    type: Schema.Types.Mixed
  },
  status: {
    type: String,
    default: 'requires_input'
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});
