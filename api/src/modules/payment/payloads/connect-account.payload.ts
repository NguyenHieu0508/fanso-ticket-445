import {
  IsOptional, IsString, IsIn, IsMongoId
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class ConnectAccountPayload {
  @ApiProperty()
  @IsString()
  @IsOptional()
  @IsIn(['team', 'team_account', 'performer_account'])
    type: string;

  @ApiProperty()
  @IsOptional()
  @IsMongoId()
    teamId: string;

  @ApiProperty()
  @IsOptional()
  @IsMongoId()
    performerId: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  @IsIn(['individual', 'company', 'non_profit'])
    businessType: string;
}
