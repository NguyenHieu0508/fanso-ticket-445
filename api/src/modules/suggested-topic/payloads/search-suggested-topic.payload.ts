import {
  IsOptional,
  IsString,
  IsEnum,
  IsBoolean
} from 'class-validator';
import { SearchRequest } from 'src/kernel';
import { Transform } from 'class-transformer';

export class SearchSuggestedTopicPayload extends SearchRequest {
  @IsEnum(['any', 'hs', 'college'])
  @IsOptional()
    level?: string;

  @IsEnum(['any', 'athlete', 'coach'])
  @IsOptional()
    role?: string;

  @IsBoolean()
  @IsOptional()
  @Transform(({ value }) => value === 'true' || value === true)
    active?: boolean;
}
