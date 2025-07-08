import { ApiProperty } from '@nestjs/swagger';
import {
  IsIn, IsNotEmpty, IsOptional, IsString
} from 'class-validator';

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
