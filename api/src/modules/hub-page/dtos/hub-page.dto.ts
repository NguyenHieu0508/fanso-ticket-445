import { pick } from 'lodash';

export class HubPageDto {
  slug: String;

  targetUrl: String;

  createdAt: Date;

  updatedAt: Date;

  constructor(data?: Partial<HubPageDto>) {
    Object.assign(
      this,
      pick(data, [
        'slug',
        'targetUrl',
        'createdAt',
        'updatedAt'
      ])
    );
  }
}
