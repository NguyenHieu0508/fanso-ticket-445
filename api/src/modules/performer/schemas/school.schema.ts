import * as mongoose from 'mongoose';

const schoolSchema = new mongoose.Schema({

  id: { type: String, required: true, index: true },
  displayName: { type: String, required: true },
  nickName: { type: String, required: true },
  mascot: { type: String },
  abbreviation: { type: String },
  city: { type: String },
  state: { type: String },
  country: { type: String },
  fullName: { type: String },
  division: { type: String },
  conference: { type: String },
  color1: { type: String },
  color2: { type: String },
  color3: { type: String },
  altName1: { type: String },
  altName2: { type: String },
  altName3: { type: String }
});

export const SchoolSchema = schoolSchema;
