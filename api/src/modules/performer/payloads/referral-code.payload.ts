import { ApiProperty } from '@nestjs/swagger';
import {
  IsEnum, IsMongoId, IsNotEmpty, IsOptional
} from 'class-validator';

export class CreateReferralPayload {
  @ApiProperty()
  @IsMongoId()
  @IsNotEmpty()
    userId: string;

  @ApiProperty()
  @IsMongoId()
  @IsOptional()
    sponsorId: string;

  @ApiProperty()
  @IsMongoId()
  @IsNotEmpty()
    teamId: string;
}

export class UpdateReferralPayload {
  @IsEnum(['pending', 'completed'])
  @IsOptional()
    status?: 'pending' | 'completed';
}
