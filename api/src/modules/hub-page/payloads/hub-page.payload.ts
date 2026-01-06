/* eslint-disable indent */
import {
  IsString,
  IsNotEmpty,
  IsUrl
} from 'class-validator';
import { SearchRequest } from 'src/kernel';

export class HubPageCreatePayload {
  @IsString()
  @IsNotEmpty()
  slug: string;

  @IsUrl()
  @IsNotEmpty()
  targetUrl: string;
}

export class HubPageSearchRequest extends SearchRequest {
  slug?: string;

  targetUrl?: string;
}
