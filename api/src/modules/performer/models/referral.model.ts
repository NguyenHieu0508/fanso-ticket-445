import { Document, Types } from 'mongoose';

export class ReferralModel extends Document {
  userId: Types.ObjectId;

  teamId: Types.ObjectId;

  sponsorId: Types.ObjectId;

  sourceType: string;

  status: 'pending' | 'opened' | 'rejected' | 'completed';

  type : string;

  code: string;

  createdAt: Date;

  updatedAt: Date;
}
