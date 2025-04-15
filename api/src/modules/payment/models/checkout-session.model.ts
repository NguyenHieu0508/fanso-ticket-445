import { Document, Types } from 'mongoose';

export class CheckoutSessionModel extends Document {
  sessionId: string;

  sourceId: Types.ObjectId;

  targetId: Types.ObjectId;

  amountSubtotal: number;

  amountTotal: number;

  currency: string;

  customer: string;

  liveMode: boolean;

  mode: string;

  paymentStatus: string;

  expiresAt: Date;

  metaData: Object;

  status: string;

  uiMode: string;

  paymentGateway: string;

  url: string;

  transactionId: Types.ObjectId;

  createdAt: Date;

  updatedAt: Date;
}
