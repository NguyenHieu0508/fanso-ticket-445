import { Document } from 'mongoose';
import { ObjectId } from 'mongodb';

export class StripeConnectAccountModel extends Document {
  source: string;

  sourceId: ObjectId;

  accountToken: string;

  accountId: string;

  metaData: any;

  taxCode: string;

  taxHeadOffice: any;

  payoutsEnabled: boolean;

  detailsSubmitted: boolean;

  status : string;

  createdAt: Date;

  updatedAt: Date;
}
