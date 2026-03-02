import { pick } from 'lodash';

export class ProxyDto {
  slug: String;

  targetUrl: String;

  mode: string;

  createdAt: Date;

  updatedAt: Date;

  constructor(data?: Partial<ProxyDto>) {
    Object.assign(
      this,
      pick(data, [
        'slug',
        'targetUrl',
        'mode',
        'createdAt',
        'updatedAt'
      ])
    );
  }
}
