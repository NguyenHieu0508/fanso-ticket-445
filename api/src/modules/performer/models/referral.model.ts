import { Document, Types } from 'mongoose';

export class ReferralModel extends Document {
  userId: Types.ObjectId;

  teamId: Types.ObjectId;

  sponsorId: Types.ObjectId;

  status: 'pending' | 'opened' | 'rejected' | 'completed';

  code: string;

  createdAt: Date;

  updatedAt: Date;
}
