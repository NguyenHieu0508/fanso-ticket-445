import { ObjectId } from 'mongodb';
import { Document } from 'mongoose';

export class StripeIdentityModel extends Document {
  source: string;

  sourceId: ObjectId;

  identityId: string;

  metaData: any;

  url : string;

  status : string;

  createdAt: Date;

  updatedAt: Date;
}
