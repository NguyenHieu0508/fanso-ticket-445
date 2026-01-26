import {
  IsString,
  IsOptional,
  IsArray,
  IsEnum,
  IsBoolean,
  IsNotEmpty
} from 'class-validator';

export class CreateSuggestedTopicPayload {
  @IsString()
  @IsNotEmpty()
    prompt: string;

  @IsArray()
  @IsOptional()
    sportsIds?: string[];

  @IsEnum(['any', 'hs', 'college'])
  @IsOptional()
    level?: string;

  @IsEnum(['any', 'athlete', 'coach'])
  @IsOptional()
    role?: string;

  @IsEnum([
    'weekly',
    'monthly',
    'season:spring',
    'season:summer',
    'season:fall',
    'season:winter',
    'yearly',
    'once_ever'
  ])
  @IsOptional()
    maxFrequency?: string;

  @IsBoolean()
  @IsOptional()
    active?: boolean;
}
