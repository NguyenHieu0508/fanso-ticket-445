import * as mongoose from 'mongoose';

const sportSchema = new mongoose.Schema({
  slug: { type: String, required: true, index: true },
  gender: { type: String, required: true },
  is_men: { type: Boolean, required: true },
  is_women: { type: Boolean, required: true },
  sport: { type: String, required: true },
  season: { type: String, required: true },
  is_nongendered: { type: Boolean, required: true }
});

export const SportSchema = sportSchema;
