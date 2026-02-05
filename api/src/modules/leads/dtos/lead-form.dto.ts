import { pick } from 'lodash';

export class LeadFormDto {
  _id: String;

  firstName: String;

  lastName: String;

  email: String;

  phone: String;

  school: String;

  teamName: String;

  eventName: String;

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
