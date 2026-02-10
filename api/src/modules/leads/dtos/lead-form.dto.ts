import { pick } from 'lodash';

export class LeadFormDto {
  _id: string;

  firstName: string;

  lastName: string;

  email: string;

  phone: string;

  school: string;

  teamName: string;

  eventName: string;

  createdAt: Date;

  updatedAt: Date;

  constructor(data?: Partial<LeadFormDto>) {
    Object.assign(
      this,
      pick(data, [
        '_id',
        'firstName',
        'lastName',
        'email',
        'phone',
        'school',
        'teamName',
        'eventName',
        'createdAt',
        'updatedAt'
      ])
    );
  }
}
