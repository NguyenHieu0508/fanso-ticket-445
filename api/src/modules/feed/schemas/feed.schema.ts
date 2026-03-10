import { Schema } from 'mongoose';
import { STATUS } from 'src/kernel/constants';

export const FeedSchema = new Schema({
  type: {
    type: String,
    index: true
  },
  fromSourceId: {
    type: Schema.Types.ObjectId,
    index: true
  },
  fromSource: {
    type: String,
    index: true
  },
  title: String,
  slug: {
    type: String,
    index: true,
    unique: true,
    lowercase: true,
    trim: true,
    sparse: true
  },
  text: { type: String, index: true },
  pollDescription: String,
  fileIds: [{
    type: Schema.Types.ObjectId,
    _id: false
  }],
  pollIds: [{
    type: Schema.Types.ObjectId,
    _id: false
  }],
  pollExpiredAt: {
    type: Date,
    default: Date.now
  },
  streamingScheduled: {
    type: Date
  },
  teaserId: {
    type: Schema.Types.ObjectId
  },
  thumbnailId: {
    type: Schema.Types.ObjectId
  },
  status: {
    type: String,
    index: true,
    default: STATUS.ACTIVE
  },
  teamIds: [{
    type: Schema.Types.ObjectId,
    index: true
  }],
  pinnedOn: [{
    teamId: {
      type: Schema.Types.ObjectId
    },
    pinnedAt: { type: Date },
    _id: false
  }],
  isPinned: { type: Boolean, default: false },
  pinnedAt: { type: Date },
  totalLike: { type: Number, default: 0 },
  totalComment: { type: Number, default: 0 },
  isSale: { type: Boolean, default: false },
  price: { type: Number, default: 0 },
  isSchedule: { type: Boolean, default: false },
  scheduleAt: { type: Date, default: Date.now },
  talkjsConversationId: { type: String },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

FeedSchema.index({
  text: 1
});

FeedSchema.index({
  status: 1, fromSourceId: 1
});
FeedSchema.index({
  isSchedule: 1,
  scheduleAt: 1
});
