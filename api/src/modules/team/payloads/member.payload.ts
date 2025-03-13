import {
  IsOptional, ArrayMinSize, IsArray, IsMongoId
} from 'class-validator';
import { Types } from 'mongoose';

export class MemberTeamPayload {
  @IsMongoId()
    teamId: string; // Reference to the team

  @IsArray()
  @ArrayMinSize(1)
  @IsMongoId({ each: true })
    rosterIds: Types.ObjectId[]; // Array of athlete IDs

  @IsArray()
  @IsOptional()
  @IsMongoId({ each: true })
    virtualMemberIds?: string[]; // Virtual members (optional)

  @IsArray()
  @IsOptional()
  @IsMongoId({ each: true })
    staffIds?: Types.ObjectId[]; // Staff members (optional)
}
