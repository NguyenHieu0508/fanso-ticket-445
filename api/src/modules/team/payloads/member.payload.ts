import {
  IsOptional, ArrayMinSize, IsArray, IsMongoId,
  IsNotEmpty
} from 'class-validator';
import { Types } from 'mongoose';

export class MemberTeamPayload {
  @IsMongoId()
  @IsNotEmpty()
    teamId: Types.ObjectId; // Reference to the team

  @IsArray()
  @ArrayMinSize(1)
  @IsMongoId({ each: true })
    rosterIds: Types.ObjectId[]; // Array of athlete IDs

  @IsArray()
  @IsOptional()
  @IsMongoId({ each: true })
    virtualMemberIds?: Types.ObjectId[]; // Virtual members (optional)

  @IsArray()
  @IsOptional()
  @IsMongoId({ each: true })
    staffIds?: Types.ObjectId[]; // Staff members (optional)
}
