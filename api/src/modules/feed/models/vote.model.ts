import { Document } from 'mongoose';
import { Types } from 'mongoose';

export class VoteModel extends Document {
  fromSourceId?: string | Types.ObjectId;

  fromSource?: string;

  targetId?: string | Types.ObjectId;

  targetSource?: string;

  refId?: string | Types.ObjectId;

  createdAt?: Date;

  updatedAt?: Date;
}
