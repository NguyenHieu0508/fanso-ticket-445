/* eslint-disable indent */
import {
  IsString,
  IsNotEmpty
} from 'class-validator';
import { SearchRequest } from 'src/kernel';

export class LeadEventCreatePayload {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsString()
  @IsNotEmpty()
  slug: string;
}

export class LeadEventSearchRequest extends SearchRequest {
  name?: string;

  slug?: string;
}
