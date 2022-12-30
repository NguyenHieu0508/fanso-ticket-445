import { Document } from 'mongoose';
import { ObjectId } from 'mongodb';

export class SubscriptionPlanModel extends Document {
  performerId: ObjectId;

  paymentGateway: string;

  subscriptionType: string;

  price: number;

  planId: string;

  metaData: any;

  createdAt: Date;

  updatedAt: Date;
}
