import {
  IsNotEmpty,
  IsString,
  IsIn,
  IsOptional
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class SubscribePerformerPayload {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
    performerId: string;

  @IsString()
  @IsOptional()
    cardId: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsIn(['monthly', 'yearly', 'free', 'super_monthly'])
    type: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    paymentGateway: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    successUrl: string;
}

export class SubscribeTeamPayload {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
    teamId: string;

  @IsString()
  @IsOptional()
    cardId: string;

  @ApiProperty()
  @IsNotEmpty()
  @IsIn(['team_monthly', 'team_yearly', 'free', 'super_monthly'])
    type: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    paymentGateway: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    successUrl: string;
}
