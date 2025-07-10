import { Types } from 'mongoose';
import { pick } from 'lodash';
import { PerformerDto } from 'src/modules/performer/dtos';

export class ModerationDto {
  _id: Types.ObjectId;

  objectId: Types.ObjectId;

  objectType: String;

  sourceId: Types.ObjectId;

  sourceInfo?: PerformerDto;

  moderatorId: Types.ObjectId;

  moderatorInfo?: PerformerDto;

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
        'objectId',
        'objectType',
        'sourceId',
        'sourceInfo',
        'moderatorId',
        'moderatorInfo',
        'moderatorType',
        'status',
        'metadata',
        'updatedAt'
      ])
    );
  }
}
