import { Types } from 'mongoose';
import { pick } from 'lodash';

export class SendgridLogDto {
  _id: Types.ObjectId;

  queuedId: String;

  metadata: any[];

  createdAt: Date;

  updatedAt: Date;

  constructor(data?: Partial<SendgridLogDto>) {
    Object.assign(
      this,
      pick(data, [
        '_id',
        'queuedId',
        'metadata',
        'createdAt',
        'updatedAt'
      ])
    );
  }
}
