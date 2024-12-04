import {
  IsOptional, IsString
} from 'class-validator';

export class ConnectAccountPayload {
  @IsString()
  @IsOptional()
    type: string;

  @IsString()
  @IsOptional()
    teamId: string;

  @IsString()
  @IsOptional()
    performerId: string;
}
