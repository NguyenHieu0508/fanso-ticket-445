import { Schema } from 'mongoose';

export const ReferralSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, required: true, index: true },
  teamId: { type: Schema.Types.ObjectId, required: true, index: true },
  sponsorId: { type: Schema.Types.ObjectId, required: true, index: true },
  status: {
    type: String,
    enum: ['pending', 'opened', 'rejected', 'completed'],
    default: 'pending'
  },
  code: { type: String, required: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});
