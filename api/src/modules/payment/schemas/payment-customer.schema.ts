import { Schema } from 'mongoose';

export const PaymentCustomerSchema = new Schema({
  // user, model, etc...
  source: {
    type: String,
    index: true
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
  customerId: String,
  name: String,
  email: String,
  address: Object,
  currency: String,
  shipping: Object,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
}, {
  collection: 'paymentcustomers'
});

PaymentCustomerSchema.index({
  sourceId: 1,
  paymentGateway: 1,
  isProduction: 1
});
