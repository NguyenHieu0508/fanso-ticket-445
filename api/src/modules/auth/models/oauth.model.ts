import { ObjectId } from 'mongodb';
import { Document } from 'mongoose';

export class OAuthLoginModel extends Document {
  source: string;

  sourceId: ObjectId;

  provider: string;

  value: string;

  createdAt: Date;

  updatedAt: Date;
}
