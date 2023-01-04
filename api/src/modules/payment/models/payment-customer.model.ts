import { Document } from 'mongoose';
import { ObjectId } from 'mongodb';

export class PaymentCustomerModel extends Document {
  source: string;

  sourceId: ObjectId;

  paymentGateway: string;

  isProduction: boolean;

  customerId: string;

  name: string;

  email: string;

  createdAt: Date;

  updatedAt: Date;
}
