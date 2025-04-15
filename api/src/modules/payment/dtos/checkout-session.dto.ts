import { Types } from 'mongoose';
import { pick } from 'lodash';

export class ICheckoutSessionResponse {
  _id: string;

  sessionId: string;

  sourceId: Types.ObjectId;

  targetId: Types.ObjectId;

  amountSubtotal: number;

  amountTotal: number;

  currency: string;

  mode: string;

  paymentStatus: string;

  expiresAt: Date;

  status: string;

  uiMode: string;

  paymentGateway: string;

  url: string;

  createdAt: Date;

  updatedAt: Date;
}

export class CheckoutSessionDto {
  _id: string;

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

  constructor(data?: Partial<CheckoutSessionDto>) {
    data
      && Object.assign(
        this,
        pick(data, [
          '_id',
          'sessionId',
          'sourceId',
          'targetId',
          'amountSubtotal',
          'amountTotal',
          'currency',
          'customer',
          'liveMode',
          'mode',
          'paymentStatus',
          'expiresAt',
          'metaData',
          'status',
          'uiMode',
          'paymentGateway',
          'url',
          'transactionId',
          'createdAt',
          'updatedAt'
        ])
      );
  }

  toResponse(includePrivateInfo = false): ICheckoutSessionResponse {
    const publicInfo = {
      _id: this._id,
      sourceId: this.sourceId,
      targetId: this.targetId,
      amountSubtotal: this.amountSubtotal,
      amountTotal: this.amountTotal,
      currency: this.currency,
      mode: this.mode,
      paymentStatus: this.paymentStatus,
      expiresAt: this.expiresAt,
      status: this.status,
      uiMode: this.uiMode,
      paymentGateway: this.paymentGateway,
      url: this.url,
      transactionId: this.transactionId,
      sessionId: this.sessionId,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };

    const privateInfo = {
      customer: this.customer,
      liveMode: this.liveMode,
      metaData: this.metaData
    };
    if (!includePrivateInfo) {
      return publicInfo;
    }

    return {
      ...publicInfo,
      ...privateInfo
    };
  }
}
