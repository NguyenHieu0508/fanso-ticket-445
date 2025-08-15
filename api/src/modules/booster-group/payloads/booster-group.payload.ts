/* eslint-disable indent */
import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMinSize, IsArray, IsBoolean, IsEmail, IsMongoId, IsNotEmpty, IsOptional, IsString
} from 'class-validator';

export class BoosterPayload {
  @ApiProperty()
  @IsString()
  @IsOptional()
  name: string;

  @ApiProperty()
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  phone: string;
}

export class AddBoosterGroupPayload {
  @ApiProperty()
  @IsArray()
  @ArrayMinSize(1)
  boostersPayload: BoosterPayload[];

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  textToUser: boolean;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  emailToUser: boolean;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
  emailToParent: boolean;

  @ApiProperty()
  @IsString()
  @IsOptional()
  sendMailTimingMode: string;
}

export class BoosterResponseJoinPayload {
  @IsNotEmpty()
  @IsString()
  @ApiProperty()
  inviteCode: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty()
  action: string;

  @IsNotEmpty()
  @ApiProperty()
  @IsMongoId()
  messageId: string;
}
