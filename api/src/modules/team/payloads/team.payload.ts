import {
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

import { Types } from 'mongoose';

export class CreateTeamPayload {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ description: 'Name of the team' })
    name: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'Description of the team', nullable: true })
    description?: string;

  @IsOptional()
  @ApiProperty({
    description: 'Array of athlete IDs',
    type: [String],
    nullable: true
  })
    memberIds?: Types.ObjectId[];

  @IsOptional()
  @ApiProperty({
    description: 'Array of athlete IDs',
    type: [String],
    nullable: true
  })
    virtualMemberIds?: Types.ObjectId[];

  @IsOptional()
  @ApiProperty({
    description: 'Array of owner IDs',
    type: [String],
    nullable: true
  })
    owners?: Types.ObjectId[];

  @IsOptional()
  @ApiProperty({
    description: 'Athlete ID for Player of the Week',
    nullable: true
  })
    playerOfTheWeekId?: Types.ObjectId;

  @IsOptional()
  @ApiProperty({
    description: 'ID of owner share bank account',
    nullable: true
  })
    managerBankAccountId?: Types.ObjectId;

  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'Support box text', nullable: true })
    supportBoxText?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'Subscription information', nullable: true })
    subscriptionInfo?: string;

  @IsOptional()
  @ApiProperty({ description: 'Monthly Subscription price', nullable: true })
    monthlySubscriptionPrice?: number;

  @IsOptional()
  @ApiProperty({ description: 'Yearly Subscription price', nullable: true })
    yearlySubscriptionPrice?: number;

  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'Instagram link', nullable: true })
    instagram: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'Tiktok link', nullable: true })
    tiktok: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'Player of the week content', nullable: true })
    potwContent : string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty()
    slug: string;

  @IsOptional()
  @IsBoolean()
  @ApiProperty()
    hidePOTW: boolean;
}
