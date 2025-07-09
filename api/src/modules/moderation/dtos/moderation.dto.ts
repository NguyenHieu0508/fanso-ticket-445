import { Types } from 'mongoose';
import { pick } from 'lodash';

export class ModerationDto {
  _id: Types.ObjectId;

  objectId: Types.ObjectId;

  sourceId: Types.ObjectId;

  moderatorId: Types.ObjectId;

  moderatorType: String;

  status: String;

  metadata: any;

  createdAt: Date;

  updatedAt: Date;

  constructor(data: Partial<ModerationDto>) {
    Object.assign(
      this,
      pick(data, [
        '_id',
        'sourceId',
        'moderatorId',
        'moderatorType',
        'status',
        'metadata',
        'updatedAt'
      ])
    );
  }
}
