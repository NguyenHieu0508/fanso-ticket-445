import { Schema } from 'mongoose';

export const ReferralSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, required: true, index: true },
  teamId: { type: Schema.Types.ObjectId, required: true, index: true },
  sourceType: { type: Schema.Types.ObjectId, required: true },
  sponsorId: { type: Schema.Types.ObjectId, index: true },
  status: {
    type: String,
    enum: ['pending', 'opened', 'rejected', 'completed'],
    default: 'pending'
  },
  type: {
    type: String
  },
  code: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});
