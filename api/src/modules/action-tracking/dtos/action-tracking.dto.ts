import { Types } from 'mongoose';
import { pick } from 'lodash';
import { PerformerDto } from 'src/modules/performer/dtos';

export class ActionTrackingDto {
  _id: Types.ObjectId;

  actionObjectId: Types.ObjectId;

  targetId: Types.ObjectId;

  inviterId: Types.ObjectId;

  description: String;

  type: String;

  actionUrl: String;

  previousUrl: String;

  actionInfo: any;

  targetInfo: any;

  inviterInfo: PerformerDto;

  createdAt: Date;

  updatedAt: Date;

  constructor(data?: Partial<ActionTrackingDto>) {
    Object.assign(
      this,
      pick(data, [
        '_id',
        'actionObjectId',
        'targetId',
        'inviterId',
        'description',
        'type',
        'actionUrl',
        'previousUrl',
        'actionInfo',
        'targetInfo',
        'inviterInfo',
        'createdAt',
        'updatedAt'
      ])
    );
  }

  toResponse(includePrivateInfo = false) {
    const publicInfo = {
      _id: this._id,
      actionObjectId: this.actionObjectId,
      targetId: this.targetId,
      inviterId: this.inviterId,
      description: this.description,
      type: this.type,
      actionUrl: this.actionUrl,
      previousUrl: this.previousUrl,
      actionInfo: this.actionInfo,
      targetInfo: this.targetInfo,
      inviterInfo: this.inviterInfo,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };

    const privateInfo = {};
    if (!includePrivateInfo) {
      return publicInfo;
    }

    return {
      ...publicInfo,
      ...privateInfo
    };
  }
}
