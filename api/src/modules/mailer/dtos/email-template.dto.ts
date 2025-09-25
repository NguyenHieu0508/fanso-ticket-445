import { Types } from 'mongoose';
import { pick } from 'lodash';

export class EmailTemplateDto {
  _id: Types.ObjectId;

  name: string;

  description: string;

  key: string;

  value: string;

  layout: string;

  subject: string;

  content: string;

  createdAt: Date;

  updatedAt: Date;

  constructor(data?: Partial<EmailTemplateDto>) {
    Object.assign(
      this,
      pick(data, [
        '_id',
        'name',
        'description',
        'key',
        'value',
        'layout',
        'subject',
        'content',
        'createdAt',
        'updatedAt'
      ])
    );
  }
}
