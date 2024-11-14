import {
  IsNotEmpty,
  IsOptional,
  IsString,
  IsArray,
  IsMongoId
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
  @IsArray()
  @IsMongoId({ each: true })
  @ApiProperty({
    description: 'Array of athlete IDs',
    type: [String],
    nullable: true
  })
    roster?: Types.ObjectId[];

  @IsOptional()
  @IsArray()
  @IsMongoId({ each: true })
  @ApiProperty({
    description: 'Array of owner IDs',
    type: [String],
    nullable: true
  })
    owners?: Types.ObjectId[];

  @IsOptional()
  @IsMongoId()
  @ApiProperty({
    description: 'Athlete ID for Player of the Week',
    nullable: true
  })
    playerOfTheWeek?: Types.ObjectId;

  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'Support box text', nullable: true })
    supportBoxText?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'Subscription information', nullable: true })
    subscriptionInfo?: string;
}
