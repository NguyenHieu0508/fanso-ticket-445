/* eslint-disable indent */
import {
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Types } from 'mongoose';

import { SearchRequest } from 'src/kernel/common';

export class CreateActionTrackingPayload {
  @ApiProperty()
  @IsNotEmpty()
  @IsMongoId()
  actionObjectId: Types.ObjectId;

  @ApiProperty()
  @IsOptional()
  @IsMongoId()
  targetId: Types.ObjectId;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  type: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  actionUrl?: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  previousUrl?: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  inviteCode: string;
}

export class ActionTrackingSearchRequestPayload extends SearchRequest {
  @ApiProperty()
  @IsString()
  @IsOptional()
  type: string;
}
