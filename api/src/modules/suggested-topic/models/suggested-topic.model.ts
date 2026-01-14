import { Document, Types } from 'mongoose';

export class SuggestedTopicModel extends Document {
  prompt: string;

  sportsIds: Types.ObjectId[];

  level: string;

  role: string;

  maxFrequency: string;

  active: boolean;

  createdAt: Date;

  updatedAt: Date;
}
