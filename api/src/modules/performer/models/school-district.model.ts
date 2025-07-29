import { Document } from 'mongoose';

export class SchoolDistrictModel extends Document {
  name: string;

  state: string;

  website: string;

  stateLeadId: string;

  leadId: Number;

  createdAt: Date;

  updatedAt: Date;
}
