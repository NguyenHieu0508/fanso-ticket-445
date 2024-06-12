import { Schema, Types } from 'mongoose';
import { SOURCE_TYPE } from '../constants';

export const payoutRequestSchema = new Schema({
  source: {
    index: true,
    type: String,
    enum: [SOURCE_TYPE.PERFORMER, SOURCE_TYPE.AGENT],
    default: SOURCE_TYPE.PERFORMER
  },
  sourceId: {
    index: true,
    type: Types.ObjectId
  },
  paymentAccountType: {
    type: String,
    index: true,
    default: 'stripe'
  },
  requestNote: {
    type: String
  },
  adminNote: {
    type: String
  },
  status: {
    type: String,
    enum: ['pending', 'approved', 'rejected', 'done'],
    default: 'pending',
    index: true
  },
  requestTokens: {
    type: Number,
    default: 0
  },
  tokenConversionRate: {
    type: Number,
    default: 1
  },
  payoutId: {
    type: String,
    index: true
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

payoutRequestSchema.index({
  sourceId: 1,
  status: 1
});
