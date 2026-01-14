import { Schema, Types } from 'mongoose';

export const SuggestedTopicViewSchema = new Schema({
  topicId: {
    type: Types.ObjectId,
    ref: 'SuggestedTopic',
    required: true,
    index: true
  },
  performerId: {
    type: Types.ObjectId,
    ref: 'Performer',
    required: true,
    index: true
  },
  viewedAt: {
    type: Date,
    default: Date.now
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Compound index for efficient queries
SuggestedTopicViewSchema.index({ performerId: 1, topicId: 1 });
SuggestedTopicViewSchema.index({ performerId: 1, viewedAt: -1 });
