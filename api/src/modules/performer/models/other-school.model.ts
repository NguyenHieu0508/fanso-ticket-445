import { Document, Types } from 'mongoose';

export class OtherSchoolModel extends Document {
  objectId: Types.ObjectId;

  objectType: string;

  displayName: string;

  status: string;

  createdAt: Date;

  updatedAt: Date;
}
