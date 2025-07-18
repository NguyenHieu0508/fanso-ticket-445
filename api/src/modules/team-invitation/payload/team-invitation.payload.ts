/* eslint-disable indent */
import {
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsObject,
  IsOptional,
  IsString
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTeamInvitationPayload {
  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  name: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsString()
  slug: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  message: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  educationType: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  education: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  schoolName: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  schoolCity: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  schoolDistrict: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  schoolState: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  schoolCountry: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  sport: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  otherSchoolName: string;

  @ApiProperty()
  @IsOptional()
  @IsObject()
  college: any;

  @ApiProperty()
  @IsOptional()
  @IsBoolean()
  isSendMail: boolean;

  @ApiProperty()
  @IsEmail()
  @IsOptional()
  recipientEmail: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  firstNameRecipient: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  lastNameRecipient: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  logoId: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  posterId: string;
}
