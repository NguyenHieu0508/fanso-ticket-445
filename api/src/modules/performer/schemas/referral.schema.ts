import { Schema } from 'mongoose';

export const ReferralSchema = new Schema({
  userId: { type: Schema.Types.ObjectId, required: true, index: true },
  sponsorId: { type: Schema.Types.ObjectId, required: true, index: true },
  teamId: { type: Schema.Types.ObjectId, required: true },
  status: {
    type: String,
    enum: ['pending', 'completed'],
    default: 'pending'
  },
  referralCode: { type: String, required: true, unique: true },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});
