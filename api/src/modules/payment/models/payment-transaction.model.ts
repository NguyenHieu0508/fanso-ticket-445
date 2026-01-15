import { Document, Types } from 'mongoose';

export class PaymentProductModel {
  name: string;

  description: string;

  price: number;

  extraInfo?: any;

  productType: string;

  productId: Types.ObjectId;

  performerId?: Types.ObjectId;

  teamId?: Types.ObjectId;

  quantity: number;
}

export class PaymentTransactionModel extends Document {
  paymentGateway: string;

  source: string;

  sourceId: Types.ObjectId;

  target: string;

  targetId: Types.ObjectId;

  performerId: Types.ObjectId;

  teamId: Types.ObjectId;

  couponInfo: any;

  // subscription, store, etc...
  type: string;

  totalPrice: number;

  originalPrice: number;

  tax: number;

  products: PaymentProductModel[];

  paymentResponseInfo: any;

  invoiceId: string;

  stripeClientSecret: string;

  status: string;

  isRenewal: boolean;

  createdAt: Date;

  updatedAt: Date;
}
