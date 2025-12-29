/* eslint-disable indent */
import { ApiProperty } from '@nestjs/swagger';
import {
  IsOptional,
  IsString,
  IsDateString
} from 'class-validator';

export class TeamSchedulePayload {
  @ApiProperty()
  @IsOptional()
  @IsString()
  schoolName: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  location: string;

  @ApiProperty()
  @IsDateString()
  @IsOptional()
  matchAt: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  time: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  score: string;
}
