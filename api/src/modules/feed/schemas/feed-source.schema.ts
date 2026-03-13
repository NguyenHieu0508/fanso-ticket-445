import { Schema } from 'mongoose';

export const FeedSourceSchema = new Schema({
  feedId: {
    type: Schema.Types.ObjectId,
    index: true
  },
  sourceId: {
    type: Schema.Types.ObjectId,
    index: true
  },
  sourceType: {
    type: String,
    index: true
  },
  moderationStatus: {
    type: String,
    index: true
  },
  isPinned: {
    type: Boolean,
    default: false
  },
  pinnedAt: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now,
    index: true
  }
});

FeedSourceSchema.index({
  sourceId: 1,
  moderationStatus: 1,
  isPinned: -1,
  createdAt: -1
});
