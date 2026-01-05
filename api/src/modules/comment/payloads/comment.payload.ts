/* eslint-disable indent */
import {
  IsString, IsOptional, IsNotEmpty, ValidateIf,
  IsMongoId
} from 'class-validator';

export class CommentCreatePayload {
  @ValidateIf((o) => !o.commentReactionId)
  @IsString()
  @IsNotEmpty()
  content: string;

  @IsString()
  @IsOptional()
  objectType: string;

  @IsString()
  @IsNotEmpty()
  objectId: string;

  @IsMongoId()
  @IsOptional()
  commentReactionId: string;
}

export class CommentEditPayload {
  @IsString()
  @IsNotEmpty()
  content: string;

  @IsString()
  @IsOptional()
  objectType: string;
}
