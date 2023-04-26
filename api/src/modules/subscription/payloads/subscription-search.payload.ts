import { SearchRequest } from 'src/kernel/common';
import { Types } from 'mongoose';

export class SubscriptionSearchRequestPayload extends SearchRequest {
  userIds?: string[] | Types.ObjectId[];

  userId?: string | Types.ObjectId;

  performerId?: string | Types.ObjectId;

  transactionId?: string | Types.ObjectId;

  subscriptionId?: string;

  subscriptionType?: string;

  paymentGateway?: string;

  status?: string;

  fromDate?: string;

  toDate?: string;

  createdAt?: Date;

  expiredAt?: Date;
}
