import { Schema } from 'mongoose';

export const StripeWebhookLogSchema = new Schema({
  id: {
    type: String,
    unique: true,
    sparse: true
  },
  object: {
    type: String
  },
  account: {
    type: String,
    index: true
  },
  created: {
    type: String
  },
  api_version: {
    type: String
  },
  type: {
    type: String
  },
  createdAt: { type: Date, default: Date.now, index: { expires: 7776000 } },
  updatedAt: { type: Date, default: Date.now }
});
