import { Document } from 'mongoose';

export class SportModel extends Document {
  gender?: string;

  sport?: string;

  slug: string;

  is_men: boolean;

  is_women: boolean;

  is_nongendered: boolean;

  season: string;

  createdAt: Date;

  updatedAt: Date;
}
