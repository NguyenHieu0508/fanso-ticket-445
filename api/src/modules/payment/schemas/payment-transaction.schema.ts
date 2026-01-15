import { Schema } from 'mongoose';

export const PaymentTransactionSchema = new Schema({
  paymentGateway: {
    type: String,
    index: true
  },
  // user, model, etc...
  source: {
    type: String,
    index: true
  },
  sourceId: {
    type: Schema.Types.ObjectId,
    index: true
  },
  // user, model, etc...
  target: {
    type: String,
    index: true
  },
  targetId: {
    type: Schema.Types.ObjectId,
    index: true
  },
  performerId: {
    type: Schema.Types.ObjectId,
    index: true
  },
  teamId: {
    type: Schema.Types.ObjectId,
    index: true
  },
  // subscription, store, etc...
  type: {
    type: String,
    index: true
  },
  products: [
    {
      _id: false,
      name: String,
      description: String,
      price: Number,
      productType: String,
      productId: Schema.Types.ObjectId,
      quantity: Number,
      tokens: Number,
      extraInfo: Schema.Types.Mixed
    }
  ],
  totalPrice: {
    type: Number,
    default: 0
  },
  originalPrice: {
    type: Number,
    default: 0
  },
  tax: {
    type: Number,
    default: 0
  },
  paymentResponseInfo: {
    type: Schema.Types.Mixed
  },
  invoiceId: String,
  stripeClientSecret: String,
  status: {
    type: String,
    index: true
  },
  couponInfo: {
    type: Schema.Types.Mixed
  },
  isRenewal: {
    type: Boolean,
    default: false
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

PaymentTransactionSchema.index({
  sourceId: 1,
  type: 1,
  performerId: 1,
  createdAt: -1
});
