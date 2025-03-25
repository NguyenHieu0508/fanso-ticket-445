import { Document, Types } from 'mongoose';

export class ReferralModel extends Document {
  userId: Types.ObjectId;

  teamId: Types.ObjectId;

  status: 'pending' | 'completed';

  code: string;

  createdAt: Date;

  updatedAt: Date;
}
