import {
  IsBoolean,
  IsMongoId,
  IsNotEmpty,
  IsOptional,
  IsString,
  ValidateIf
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Types } from 'mongoose';

export class UpdateTeamPayload {
  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'Description of the team', nullable: true })
  description?: string;

  @IsOptional()
  @ApiProperty({
    description: 'Array of athlete IDs',
    type: [Types.ObjectId],
    nullable: true
  })
  memberIds?: Types.ObjectId[];

  @IsOptional()
  @ApiProperty({
    description: 'Array of athlete IDs',
    type: [Types.ObjectId],
    nullable: true
  })
  virtualMemberIds?: Types.ObjectId[];

  @IsOptional()
  @ApiProperty({
    description: 'Array of owner IDs',
    type: [Types.ObjectId],
    nullable: true
  })
  owners?: Types.ObjectId[];

  @IsOptional()
  @ApiProperty({
    description: 'Athlete ID for Player of the Week',
    nullable: true
  })
  playerOfTheWeekId?: Types.ObjectId;

  @IsOptional()
  @IsMongoId()
  @ApiProperty({
    nullable: true
  })
  creatorId?: Types.ObjectId;

  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'Support box text', nullable: true })
  supportBoxText?: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'Subscription information', nullable: true })
  subscriptionInfo?: string;

  @IsOptional()
  @ApiProperty({ description: 'Monthly Subscription price', nullable: true })
  monthlySubscriptionPrice?: number;

  @IsOptional()
  @ApiProperty({ description: 'Yearly Subscription price', nullable: true })
  yearlySubscriptionPrice?: number;

  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'Instagram link', nullable: true })
  instagram: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'Tiktok link', nullable: true })
  tiktok: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'Twitter link', nullable: true })
  twitter: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'Web link', nullable: true })
  teamWeb: string;

  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'Player of the week content', nullable: true })
  potwContent: string;

  @IsOptional()
  @IsBoolean()
  @ApiProperty()
  hidePOTW: boolean;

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
  schoolCity: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  schoolDistrict: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  schoolStateCode: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  schoolState: string;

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
  schoolName: string;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'Visibility of boosters list: public, boosters, hidden',
    nullable: true
  })
  boosterVisibility: string;

  @IsOptional()
  @IsBoolean()
  @ApiProperty()
  showComments: boolean;

  @IsOptional()
  @IsBoolean()
  @ApiProperty()
  allowDMs: boolean;

  @IsOptional()
  @IsString()
  @ApiProperty({
    description: 'Who can moderate comments/see unmoderated comments: coaches, coaches_and_poster',
    nullable: true
  })
  commentModerationAccess: string;

  @IsOptional()
  @IsBoolean()
  @ApiProperty({ description: 'Allow athletes to go live', nullable: true })
  allowAthleteGoLive: boolean;

  @IsOptional()
  @IsBoolean()
  @ApiProperty({ description: 'Allow coach to edit roster', nullable: true })
  isRosterEditable: boolean;

  @IsOptional()
  @ApiProperty({ description: 'Commission percentage', nullable: true })
  commission?: number;

  @IsOptional()
  @IsString()
  @ApiProperty({ description: 'Moderation modes' })
  moderationMode: string;
}

export class CreateTeamPayload extends UpdateTeamPayload {
  @IsNotEmpty()
  @IsString()
  @ApiProperty({ description: 'Name of the team' })
  name: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty()
  slug: string;

  @IsString()
  @ApiProperty()
  @IsOptional()
  creatorRole: string;

  @ApiProperty()
  @IsString()
  @ValidateIf((o) => o.educationType === 'Other')
  @IsNotEmpty()
  otherSchoolName: string;

  @ApiProperty()
  @IsOptional()
  @IsString()
  invitationCode: string;
}

export class ResponseJoinTeamPayload extends UpdateTeamPayload {
  @IsNotEmpty()
  @IsString()
  @ApiProperty()
  inviteCode: string;

  @IsNotEmpty()
  @IsString()
  @ApiProperty()
  action: string;

  @IsNotEmpty()
  @ApiProperty()
  @IsMongoId()
  messageId: string;
}

export class AdminHandleJoinTeamPayload {
  @IsNotEmpty()
  @IsString()
  @ApiProperty()
  action: string;
}
