import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class SchoolCreatePayload {
  @IsString()
  @IsNotEmpty()
    displayName: string;

  @IsString()
  @IsNotEmpty()
    nickName: string;

  @IsString()
  @IsOptional()
    mascot: string;

  @IsString()
  @IsNotEmpty()
    abbreviation: string;

  @IsString()
  @IsNotEmpty()
    city: string;

  @IsString()
  @IsNotEmpty()
    state: string;

  @IsString()
  @IsNotEmpty()
    country: string;

  @IsString()
  @IsNotEmpty()
    fullName: string;

  @IsString()
  @IsOptional()
    division: string;
}

export class OtherSchoolPayload {
  @IsString()
  @IsNotEmpty()
    status: string;
}
