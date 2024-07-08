import { Document } from 'mongoose';

export class UserInfoModel extends Document {
  name: string;

  email: string;

  school: string;

  sport: string;

  phone: string;

  sendTexts: boolean;

  createdAt: Date;

  updatedAt: Date;
}
