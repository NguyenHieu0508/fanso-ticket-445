/* eslint-disable indent */
import {
  IsString, IsNotEmpty,
  IsNumber,
  IsOptional
} from 'class-validator';
import { SearchRequest } from 'src/kernel';

export class CommentReactionCreatePayload {
  @IsString()
  @IsNotEmpty()
  content: string;

  @IsNumber()
  @IsOptional()
  order: string;
}

export class CommentReactionSearchRequest extends SearchRequest {
  content?: string;

  order?: number;
}
