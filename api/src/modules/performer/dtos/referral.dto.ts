import { Types } from 'mongoose';
import { pick } from 'lodash';

export class ReferralDto {
  _id: Types.ObjectId;

  userId: Types.ObjectId;

  sponsorId: Types.ObjectId;

  teamId: Types.ObjectId;

  status: 'pending' | 'completed';

  referralCode: string;

  createdAt: Date;

  updatedAt: Date;

  constructor(data?: Partial<ReferralDto>) {
    Object.assign(
      this,
      pick(data, [
        '_id',
        'userId',
        'sponsorId',
        'teamId',
        'status',
        'referralCode',
        'createdAt',
        'updatedAt'
      ])
    );
  }
}
