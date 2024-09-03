import { Document } from 'mongoose';

export class StripeWebhookLogModel extends Document {
  id: string;

  object: string;

  account: string;

  api_version: string;

  data: any;

  created : string;

  type : string;

  createdAt: Date;

  updatedAt: Date;
}
