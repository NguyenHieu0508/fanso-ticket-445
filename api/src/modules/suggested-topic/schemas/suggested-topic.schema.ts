import { Schema, Types } from 'mongoose';

export const SuggestedTopicSchema = new Schema({
  prompt: {
    type: String,
    required: true
  },
  sportsIds: [{
    type: Types.ObjectId,
    ref: 'Sport'
  }],
  level: {
    type: String,
    enum: ['any', 'hs', 'college'],
    default: 'any'
  },
  role: {
    type: String,
    enum: ['any', 'athlete', 'coach'],
    default: 'any'
  },
  maxFrequency: {
    type: String,
    enum: [
      'weekly',
      'monthly',
      'season:spring',
      'season:summer',
      'season:fall',
      'season:winter',
      'yearly',
      'once_ever'
    ],
    default: 'weekly'
  },
  active: {
    type: Boolean,
    default: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

SuggestedTopicSchema.index({ active: 1 });
SuggestedTopicSchema.index({ level: 1 });
SuggestedTopicSchema.index({ role: 1 });
