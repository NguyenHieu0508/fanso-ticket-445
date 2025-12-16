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

  chargesEnabled: boolean;

  detailsSubmitted: boolean;

  type: string;

  business_type: string;

  teamId: ObjectId;

  balance: number;

  currentlyDue: string[];

  currentlyDueUpdatedDay: Date;

  status: string;

  closedAt: Date;

  createdAt: Date;

  updatedAt: Date;
}
