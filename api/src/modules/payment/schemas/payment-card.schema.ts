import { Schema } from 'mongoose';

export const PaymentCardSchema = new Schema({
  // user...
  source: {
    type: String
  },
  sourceId: {
    type: Schema.Types.ObjectId,
    index: true
  },
  paymentGateway: {
    type: String,
    default: 'stripe',
    index: true
  },
  isProduction: {
    type: Boolean,
    default: false
  },
  customerId: {
    type: String
  },
  holderName: String,
  last4Digits: String,
  brand: String,
  month: String,
  year: String,
  // card id, card token,...
  token: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  collection: 'paymentcards'
});

PaymentCardSchema.index({
  sourceId: 1,
  customerId: 1,
  paymentGateway: 1,
  isProduction: 1,
  last4Digits: 1,
  year: 1,
  month: 1,
  brand: 1
});
