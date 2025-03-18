import {
  IsEnum, IsMongoId, IsNotEmpty, IsOptional, IsString
} from 'class-validator';

export class CreateReferralPayload {
  @IsMongoId()
  @IsNotEmpty()
    userId: string;

  @IsMongoId()
  @IsNotEmpty()
    sponsorId: string;

  @IsMongoId()
  @IsNotEmpty()
    teamId: string;

  @IsString()
  @IsNotEmpty()
    referralCode: string;
}

export class UpdateReferralPayload {
  @IsEnum(['pending', 'completed'])
  @IsOptional()
    status?: 'pending' | 'completed';
}
