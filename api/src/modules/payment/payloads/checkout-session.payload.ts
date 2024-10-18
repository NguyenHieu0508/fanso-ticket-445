import {
  IsNotEmpty, IsString, IsOptional,
  IsBoolean,
  IsNumber,
  IsObject
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class StripeCheckoutSessionPayload {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
    refType: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    refId: string;

  @ApiProperty()
  @IsObject()
  @IsOptional()
    refInfo: object;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
    performerId: string;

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
