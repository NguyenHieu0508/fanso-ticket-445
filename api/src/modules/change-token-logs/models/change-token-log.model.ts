import { ObjectId } from 'mongodb';
import { Document } from 'mongoose';

export class ChangeTokenLogModel extends Document {
  performerId: ObjectId;

  token: Number;

  createdAt: Date;
}
