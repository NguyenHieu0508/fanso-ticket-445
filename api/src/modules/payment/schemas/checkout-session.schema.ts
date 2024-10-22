import { Schema } from 'mongoose';

export const CheckoutSessionSchema = new Schema({
  // user, model, etc...
  sessionId: {
    type: String,
    index: true
  },
  sourceId: {
    type: Schema.Types.ObjectId,
    index: true
  },
  targetId: {
    type: Schema.Types.ObjectId,
    index: true
  },
  amountSubtotal: {
    type: Number
  },
  amountTotal: {
    type: Number
  },
  currency: {
    type: String,
    default: 'usd'
  },
  customer: {
    type: String
  },
  paymentGateway: {
    type: String,
    default: 'stripe',
    index: true
  },
  liveMode: Boolean,
  mode: String,
  customerId: String,
  paymentStatus: String,
  expiresAt: Date,
  metaData: Object,
  status: String,
  uiMode: String,
  url: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  collection: 'checkoutsessions'
});
