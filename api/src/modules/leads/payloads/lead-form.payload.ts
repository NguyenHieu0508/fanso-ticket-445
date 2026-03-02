/* eslint-disable indent */
import {
  IsString,
  IsOptional,
  IsNotEmpty,
  IsEmail
} from 'class-validator';
import { SearchRequest } from 'src/kernel';

export class LeadFormCreatePayload {
  @IsString()
  @IsOptional()
  firstName: string;

  @IsString()
  @IsOptional()
  lastName: string;

  @IsEmail()
  @IsOptional()
  email: string;

  @IsString()
  @IsNotEmpty()
  phone: string;

  @IsString()
  @IsOptional()
  school: string;

  @IsString()
  @IsOptional()
  teamName: string;

  @IsString()
  @IsOptional()
  eventName: string;
}

export class LeadFormSearchRequest extends SearchRequest {
  firstName?: string;

  lastName?: string;

  email?: string;

  school?: string;
}
