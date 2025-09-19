import {
  IsString,
  IsOptional,
  IsBoolean,
  IsISO8601,
  IsEnum
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export type UserRole = 'athlete' | 'coach' | 'other';
export type SchoolType = 'high_school' | 'college';

export class EmotiveSubscribeCreatePayload {
  @ApiProperty()
  @IsString()
    userId: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
    email?: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
    phoneE164?: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
    firstName?: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
    lastName?: string;

  @ApiProperty()
  @IsEnum(['athlete', 'coach', 'other'])
    role: UserRole;

  @ApiProperty()
  @IsEnum(['high_school', 'college'])
    schoolType: SchoolType;

  @ApiProperty()
  @IsOptional()
  @IsString()
    highSchoolName?: string;

  @ApiProperty()
  @IsOptional()
    utm?: Record<string, any>;

  @ApiProperty()
  @IsISO8601()
    registeredAtISO: string;

  @ApiProperty()
  @IsOptional()
  @IsBoolean()
    smsOptIn?: boolean;

  @ApiProperty()
  @IsOptional()
  @IsString()
    emotiveSubscribeIdentifier?: string;
}
