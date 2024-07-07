import { Document } from 'mongoose';

export class SportModel extends Document {
  gender?: string;

  sport?: string;

  slug: string;

  is_men: string;

  is_women: string;

  season: string;

  createdAt: Date;

  updatedAt: Date;
}
