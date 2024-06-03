import { Document } from 'mongoose';

export class TeamModel extends Document {
  gender?: string;

  sport?: string;

  createdAt: Date;

  updatedAt: Date;
}
