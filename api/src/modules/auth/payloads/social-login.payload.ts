import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty, IsOptional } from 'class-validator';

export class AuthGooglePayload {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  tokenId: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  role: string;
}

export class OauthFacebookPayload {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  id: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  email: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  role: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  name: string;

  @ApiProperty()
  @IsOptional()
  picture: any;
}

export class OauthInstagramPayload {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  code: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  role: string;
}
