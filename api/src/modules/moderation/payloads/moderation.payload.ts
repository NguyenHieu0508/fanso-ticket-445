import { ApiProperty } from '@nestjs/swagger';
import {
  IsIn, IsNotEmpty, IsOptional, IsString
} from 'class-validator';
import { FeedSearchRequest } from 'src/modules/feed/payloads';

export class UpdateModerationPayload {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  @IsIn(['approved', 'rejected'])
    status: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    notes: string;
}

export class ModerationSearchRequest extends FeedSearchRequest {
  @ApiProperty()
  @IsString()
  @IsOptional()
  status: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  type: string;
}
