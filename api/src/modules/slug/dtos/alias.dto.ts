import { Types } from 'mongoose';
import { pick } from 'lodash';

export class AliasDto {
  _id?: Types.ObjectId;

  fileId?: Types.ObjectId;

  title?: string;

  description?: string;

  link?: string;

  status?: string;

  position?: string;

  processing?: boolean;

  photo?: any;

  createdAt?: Date;

  updatedAt?: Date;

  constructor(init?: Partial<AliasDto>) {
    Object.assign(
      this,
      pick(init, [
        '_id',
        'fileId',
        'title',
        'description',
        'link',
        'status',
        'position',
        'processing',
        'photo',
        'createdAt',
        'updatedAt'
      ])
    );
  }
}
