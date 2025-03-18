import { Document, Types } from 'mongoose';

export class ReferralModel extends Document {
  userId: Types.ObjectId;

  sponsorId: Types.ObjectId;

  teamId: Types.ObjectId;

  status: 'pending' | 'completed';

  referralCode: string;

  createdAt: Date;

  updatedAt: Date;
}
