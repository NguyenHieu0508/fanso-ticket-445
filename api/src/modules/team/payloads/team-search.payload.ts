import { IsString, IsOptional } from 'class-validator';
import { SearchRequest } from 'src/kernel/common';
import { ApiProperty } from '@nestjs/swagger';

export class TeamSearchRequest extends SearchRequest {
  @ApiProperty()
  @IsString()
  @IsOptional()
  status: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  memberIds: string;

  @ApiProperty()
  @IsString()
  @IsOptional()
  owners: string;
}
