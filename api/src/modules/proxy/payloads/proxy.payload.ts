/* eslint-disable indent */
import {
  IsString,
  IsNotEmpty,
  IsUrl,
  IsOptional,
  IsIn
} from 'class-validator';
import { SearchRequest } from 'src/kernel';

export class ProxyCreatePayload {
  @IsString()
  @IsNotEmpty()
  slug: string;

  @IsUrl()
  @IsNotEmpty()
  targetUrl: string;

  @IsString()
  @IsOptional()
  @IsIn(['proxy', 'redirect'])
  mode: string = 'proxy';
}

export class ProxySearchRequest extends SearchRequest {
  slug?: string;

  targetUrl?: string;
}
