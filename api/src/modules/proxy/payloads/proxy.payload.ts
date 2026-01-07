/* eslint-disable indent */
import {
  IsString,
  IsNotEmpty,
  IsUrl
} from 'class-validator';
import { SearchRequest } from 'src/kernel';

export class ProxyCreatePayload {
  @IsString()
  @IsNotEmpty()
  slug: string;

  @IsUrl()
  @IsNotEmpty()
  targetUrl: string;
}

export class ProxySearchRequest extends SearchRequest {
  slug?: string;

  targetUrl?: string;
}
