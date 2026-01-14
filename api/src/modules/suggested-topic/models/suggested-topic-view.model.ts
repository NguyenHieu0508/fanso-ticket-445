import { Document, Types } from 'mongoose';

export class SuggestedTopicViewModel extends Document {
  topicId: Types.ObjectId;

  performerId: Types.ObjectId;

  viewedAt: Date;

  createdAt: Date;
}
