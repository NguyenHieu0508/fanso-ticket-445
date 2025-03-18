import { Inject, Injectable } from '@nestjs/common';
import { Model } from 'mongoose';
import * as radix64 from 'radix-64';
import { ReferralModel } from '../models';
import { REFERRAL_PROVIDER } from '../providers';

@Injectable()
export class ReferralService {
  constructor(
    @Inject(REFERRAL_PROVIDER)
    private readonly ReferralCodeModel: Model<ReferralModel>
  ) {}

  // Tạo link mời ngẫu nhiên
  generateInviteCode(): string {
    const randomInt = Math.floor(Math.random() * 2 ** 32);
    return radix64.encodeInt(randomInt);
  }

  async createReferral(userId: string, sponsorId: string, teamId: string, email?: string, phone?: string) {
    const referralCode = this.generateInviteCode();
    const referral = new this.ReferralCodeModel({
      userId,
      sponsorId,
      teamId,
      referralCode,
      status: 'pending'
    });
    await referral.save();
    return referral;
  }
}
