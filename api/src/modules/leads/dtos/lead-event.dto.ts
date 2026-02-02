import { pick } from 'lodash';

export class LeadEventDto {
  _id: String;

  name: String;

  slug: String;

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
