import { ObjectId, Types } from 'mongoose';
import { pick } from 'lodash';

export interface IStripeResponse {
  payoutsEnabled: boolean;
  chargesEnabled: boolean;
  detailsSubmitted: boolean;
  type: string;
  business_type: string;
  teamId: ObjectId;
  status: string;
}

export class StripeDto {
  _id: Types.ObjectId;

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

  status: string;

  createdAt: Date;

  updatedAt: Date;

  constructor(data?: Partial<any>) {
    if (data) {
      Object.assign(
        this,
        pick(data, [
          'source',
          'sourceId',
          'accountToken',
          'accountId',
          'metaData',
          'taxCode',
          'taxHeadOffice',
          'payoutsEnabled',
          'chargesEnabled',
          'detailsSubmitted',
          'type',
          'business_type',
          'teamId',
          'balance',
          'currentlyDue',
          'status',
          'createdAt',
          'updatedAt'
        ])
      );
    }
  }

  toResponse(includePrivateInfo = false): IStripeResponse {
    const publicInfo: IStripeResponse = {
      payoutsEnabled: this.payoutsEnabled,
      chargesEnabled: this.chargesEnabled,
      detailsSubmitted: this.detailsSubmitted,
      type: this.type,
      business_type: this.business_type,
      teamId: this.teamId,
      status: this.status
    };

    if (!includePrivateInfo) {
      return publicInfo;
    }

    return {
      ...publicInfo,
      accountToken: this.accountToken,
      metaData: this.metaData
    } as IStripeResponse;
  }
}
