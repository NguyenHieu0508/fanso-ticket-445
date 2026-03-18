import { Document, Types } from 'mongoose';

export class FeedSourceModel extends Document {
  feedId: Types.ObjectId;

  sourceId: Types.ObjectId;

  sourceType: string;

  moderationStatus: string;

  isPinned: boolean;

  pinnedAt: Date;

  createdAt: Date;
}
