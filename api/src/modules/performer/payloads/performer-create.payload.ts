import {
  IsString,
  IsOptional,
  Validate,
  IsEmail,
  IsNotEmpty,
  IsIn,
  IsNumber,
  Min,
  IsBoolean,
  ArrayMinSize,
  IsArray,
  ValidateIf,
  ValidateNested
} from 'class-validator';
import { Type } from 'class-transformer';
import { Username } from 'src/modules/user/validators/username.validator';
import { ApiProperty } from '@nestjs/swagger';
import { PERFORMER_STATUSES } from '../constants';

export class PerformerRegisterPayload {
  @ApiProperty()
  @IsString()
  @IsOptional()
    name: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    firstName: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    lastName: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  @Validate(Username)
  @IsNotEmpty()
    username: string;

  @ApiProperty()
  @IsString()
  @IsNotEmpty()
    password: string;

  @ApiProperty()
  @IsEmail()
  @IsNotEmpty()
    email: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    phone: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    phoneCode: string; // international code prefix

  @ApiProperty()
  @IsString()
  @IsOptional()
    gender: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    country: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    city: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    state: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    zipcode: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    address: string;

  @ApiProperty()
  @IsString({ each: true })
  @IsOptional()
    languages: string[];

  @ApiProperty()
  @IsOptional()
  @IsString({ each: true })
    categoryIds: string[];

  @ApiProperty()
  @IsString()
  @IsOptional()
    height: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    weight: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    hair: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    pubicHair: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    butt: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    ethnicity: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    bio: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    supportText: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    adminSupportText: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    eyes: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    sexualOrientation: string;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
    isFreeSubscription: boolean;

  @ApiProperty()
  @IsNumber()
  @Min(1)
  @IsOptional()
    monthlyPrice: number;

  @ApiProperty()
  @IsNumber()
  @Min(1)
  @IsOptional()
    monthlySuperPrice: number;

  @ApiProperty()
  @IsNumber()
  @Min(1)
  @IsOptional()
    yearlyPrice: number;

  @ApiProperty()
  @IsNumber()
  @Min(1)
  @IsOptional()
    publicChatPrice: number;

  @ApiProperty()
  @IsString()
  @IsOptional()
    dateOfBirth: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    avatarId: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    idVerificationId: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    documentVerificationId: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    education: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    sport: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    position: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    jersey: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    class: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    instagram: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    tiktok: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    twitter: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    personalWeb: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    managerName: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    company: string;

  @ApiProperty()
  @IsEmail()
  @IsOptional()
    managerEmail: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    schoolName: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    previousSchoolName: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    schoolCity: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    schoolDistrict: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    schoolState: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    schoolStateCode: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    schoolCountry: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    educationType: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    inviteCode: string;

  @ApiProperty()
  @IsString()
  @ValidateIf((o) => o.educationType === 'Other')
  @IsNotEmpty()
    otherSchoolName: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    verifiedBy: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    teamId: string;
}

export class PerformerCreatePayload extends PerformerRegisterPayload {
  @ApiProperty()
  @IsString()
  @IsIn([PERFORMER_STATUSES.ACTIVE, PERFORMER_STATUSES.INACTIVE, PERFORMER_STATUSES.PENDING])
  @IsOptional()
    status = PERFORMER_STATUSES.ACTIVE;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
    verifiedEmail: boolean;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
    verifiedAccount: boolean;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
    verifiedDocument: boolean;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
    isFeatured: boolean;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
    commissionPercentage: number;

  @ApiProperty()
  @IsNumber()
  @IsOptional()
    balance: number;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
    hideAccount: boolean;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
    isVirtualPerformer: boolean;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
    isBlurLockedFeeds: boolean;
}

export class BulkCreatePerformersByAdminPayload {
  @ApiProperty({ type: [PerformerCreatePayload] })
  @IsArray()
  @ArrayMinSize(1)
  @ValidateNested({ each: true })
  @Type(() => PerformerCreatePayload)
    performers: PerformerCreatePayload[];
}

export class NonUserCreatePayload {
  @ApiProperty()
  @IsString()
  @IsOptional()
    name: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    firstName: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    lastName: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    phone: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    address: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    position: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    jersey: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    class: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    dateOfBirth: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    height: string;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
    isVirtualPerformer: boolean;
}

export class RostersPayload extends NonUserCreatePayload {
  @ApiProperty()
  @IsEmail()
  @IsNotEmpty()
    email: string;

  @ApiProperty()
  @IsEmail()
    parent1Email: string;

  @ApiProperty()
  @IsEmail()
    parent2Email: string;
}

export class AddRostersPayload {
  @IsArray()
  @ArrayMinSize(1)
    rostersPayload: RostersPayload[];

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
    textToUser: boolean;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
    emailToUser: boolean;

  @ApiProperty()
  @IsBoolean()
  @IsOptional()
    emailToParent: boolean;

  @ApiProperty()
  @IsString()
  @IsOptional()
    sendMailTimingMode: string;
}

export class StaffsPayload extends NonUserCreatePayload {
  @ApiProperty()
  @IsEmail()
  @IsNotEmpty()
    email: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
    teamRole: string;
}
