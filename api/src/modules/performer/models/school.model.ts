import { Document } from 'mongoose';

export class SchoolModel extends Document {
  id: string;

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
}
