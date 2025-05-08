import { Types } from 'mongoose';
import { pick } from 'lodash';

export class OtherSchoolDto {
  _id: Types.ObjectId;

  objectId: Types.ObjectId;

  objectType: string;

  objectInfo: any;

  displayName: string;

  status: string;

  createdAt: Date;

  updatedAt: Date;

  constructor(data?: Partial<OtherSchoolDto>) {
    Object.assign(
      this,
      pick(data, [
        '_id',
        'objectId',
        'objectType',
        'objectInfo',
        'displayName',
        'status',
        'createdAt',
        'updatedAt'
      ])
    );
  }
}
