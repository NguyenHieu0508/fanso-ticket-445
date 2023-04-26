import { SearchRequest } from 'src/kernel/common';
import { Types } from 'mongoose';
import {
  IsString,
  IsOptional,
  IsNotEmpty
} from 'class-validator';

export class EarningSearchRequestPayload extends SearchRequest {
  performerId?: string | Types.ObjectId;

  transactionId?: string | Types.ObjectId;

  sourceType?: string;

  type?: string;

  fromDate?: string | Date;

  toDate?: string | Date;

  paidAt?: string | Date;

  isPaid?: boolean;

  isToken?: any;
}

export class UpdateEarningStatusPayload {
  @IsString()
  @IsOptional()
  performerId: string;

  @IsString()
  @IsNotEmpty()
  fromDate: string | Date;

  @IsString()
  @IsNotEmpty()
  toDate: string | Date;
}
