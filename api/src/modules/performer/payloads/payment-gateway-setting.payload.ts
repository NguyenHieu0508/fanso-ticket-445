import {
  IsString,
  IsNotEmpty
} from 'class-validator';
import { Types } from 'mongoose';

export class PaymentGatewaySettingPayload {
  @IsString()
  performerId: string | Types.ObjectId;

  @IsString()
  key = 'ccbill';

  @IsString()
  status = 'active';

  @IsNotEmpty()
  value: any;
}
