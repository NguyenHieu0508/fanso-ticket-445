import { Document } from 'mongoose';

export class HighSchoolModel extends Document {
  name: string;

  district: string;

  state: string;

  schoolId: Number;

  mailStreet1: string;

  mailCity: string;

  mailState: string;

  mailZip: Number;

  mailZip4: Number;

  locationStreet1: string;

  locationCity: string;

  locationState: string;

  locationZip: Number;

  locationZip4: Number;

  phone: string;

  website: string;

  schoolType: string;

  leadId: Number;

  createdAt:Date;

  updatedAt:Date;
}
