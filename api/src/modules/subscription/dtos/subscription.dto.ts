import { Types } from 'mongoose';
import { pick } from 'lodash';

export class SubscriptionDto {
  _id: Types.ObjectId;

  subscriptionType: string;

  userId: Types.ObjectId;

  performerId: Types.ObjectId;

  teamId: Types.ObjectId;

  subscriptionId: string;

  transactionId: Types.ObjectId;

  paymentGateway: string;

  status: string;

  meta: any;

  startRecurringDate: Date;

  nextRecurringDate: Date;

  createdAt: Date;

  updatedAt: Date;

  expiredAt: Date;

  userInfo: any;

  performerInfo: any;

  teamInfo: any;

  constructor(data: Partial<SubscriptionDto>) {
    Object.assign(
      this,
      pick(data, [
        '_id',
        'subscriptionType',
        'userInfo',
        'userId',
        'performerId',
        'teamId',
        'performerInfo',
        'teamInfo',
        'subscriptionId',
        'transactionId',
        'paymentGateway',
        'status',
        'meta',
        'startRecurringDate',
        'nextRecurringDate',
        'expiredAt',
        'createdAt',
        'updatedAt'
      ])
    );
  }

  toResponse(includePrivateInfo = false) {
    const publicInfo = {
      _id: this._id,
      subscriptionType: this.subscriptionType,
      userId: this.userId,
      userInfo: this.userInfo,
      performerId: this.performerId,
      teamId: this.teamId,
      performerInfo: this.performerInfo,
      teamInfo: this.teamInfo,
      status: this.status,
      expiredAt: this.expiredAt,
      startRecurringDate: this.startRecurringDate,
      nextRecurringDate: this.nextRecurringDate,
      paymentGateway: this.paymentGateway
    };

    const privateInfo = {
      subscriptionId: this.subscriptionId,
      transactionId: this.transactionId,
      meta: this.meta
    };
    if (!includePrivateInfo) {
      return publicInfo;
    }

    return { ...publicInfo, ...privateInfo };
  }
}
