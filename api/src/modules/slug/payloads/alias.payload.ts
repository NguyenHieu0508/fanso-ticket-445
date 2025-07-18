// alias-generate.payload.ts
import {
  IsBoolean, IsNotEmpty, IsOptional, IsString
} from 'class-validator';

export class AliasGeneratePayload {
  @IsNotEmpty()
  @IsString()
    entityType: 'high-school' | 'performer' | 'college' | 'team';

  @IsOptional()
  @IsString()
    entityId: string;

  @IsOptional()
  @IsString()
    alias: string;

  @IsOptional()
  @IsBoolean()
    isPrimary?: boolean;
}

export class AliasSearchPayload extends AliasGeneratePayload {
  // TO DO
}
