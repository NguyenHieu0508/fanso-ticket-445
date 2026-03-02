import { pick } from 'lodash';

export class LeadEventDto {
  _id: string;

  name: string;

  slug: string;

  createdAt: Date;

  updatedAt: Date;

  constructor(data?: Partial<LeadEventDto>) {
    Object.assign(
      this,
      pick(data, [
        '_id',
        'name',
        'slug',
        'createdAt',
        'updatedAt'
      ])
    );
  }
}
