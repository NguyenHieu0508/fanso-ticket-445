import { Document } from 'mongoose';

export class SchoolModel extends Document {
  Id?: string;

  Level?: string;

  Name?: string;

  City?: string;

  State?: string;

  Mascot?: string;
}
