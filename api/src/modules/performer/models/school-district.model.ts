import { Document, Types } from 'mongoose';

export class SchoolDistrictModel extends Document {
  objectId: Types.ObjectId;

  objectType: string;

  displayName: string;

  status: string;

  createdAt: Date;

  updatedAt: Date;
}
