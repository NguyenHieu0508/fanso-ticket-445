import {
  IsNotEmpty, IsString, IsOptional,
  IsBoolean,
  IsNumber
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class StripeCheckoutSessionPayload {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
    destinationType : string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
    refType: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    refId: string;

  @ApiProperty()
  @IsOptional()
    refInfo: any;

  @ApiProperty()
  @IsString()
  @IsOptional()
    performerId: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    teamId: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
    currencyCode: string;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
    isMobile: boolean;

  @ApiProperty()
  @IsString()
  @IsOptional()
    existCheckoutSessionId: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    returnUrl: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    successUrl: string;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
    amount: number;
}

export class CheckoutSessionPayload extends StripeCheckoutSessionPayload {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
    paymentGateway: string;
}
