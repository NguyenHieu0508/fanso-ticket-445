import { Schema } from 'mongoose';
import { ObjectId } from 'mongodb';

export const DeviceTokenSchema = new Schema({
  userId: {
    type: ObjectId,
    index: true,
    required: true
  },
  token: {
    type: String,
    required: true,
    index: true
  },
  platform: {
    type: String,
    enum: ['web', 'ios-pwa', 'android'],
    default: 'web'
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  lastUsedAt: {
    type: Date,
    default: Date.now
  }
});

// Compound index to ensure unique token per user
DeviceTokenSchema.index({ userId: 1, token: 1 }, { unique: true });
