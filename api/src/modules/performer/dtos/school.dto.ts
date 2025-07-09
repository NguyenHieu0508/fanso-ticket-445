import { Types } from 'mongoose';
import { pick } from 'lodash';

export class SchoolDto {
  _id: Types.ObjectId;

  displayName: string;

  nickName: string;

  mascot: string;

  abbreviation: string;

  city: string;

  state: string;

  country: string;

  fullName: string;

  division: string;

  conference: string;

  color1: string;

  color2: string;

  color3: string;

  altName1: string;

  altName2: string;

  altName3: string;

  createdAt: Date;

  updatedAt: Date;

  createdBy: Types.ObjectId;

  updatedBy: Types.ObjectId;

  constructor(data?: Partial<SchoolDto>) {
    Object.assign(
      this,
      pick(data, [
        '_id',
        'displayName',
        'nickName',
        'mascot',
        'abbreviation',
        'city',
        'state',
        'country',
        'fullName',
        'division',
        'conference',
        'color1',
        'color2',
        'color3',
        'altName1',
        'altName2',
        'altName3',
        'createdAt',
        'updatedAt',
        'createdBy',
        'updatedBy'
      ])
    );
  }
}
