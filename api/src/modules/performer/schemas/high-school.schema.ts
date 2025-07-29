import { Schema } from 'mongoose';

export const HighSchoolSchema = new Schema({
  name: String,
  district: String,
  state: String,
  schoolId: Number,
  mailStreet1: String,
  mailCity: String,
  mailState: String,
  mailZip: Number,
  mailZip4: Number,
  locationStreet1: String,
  locationCity: String,
  locationState: String,
  locationZip: Number,
  locationZip4: Number,
  phone: String,
  website: String,
  schoolType: String,
  leadId: Number,
  createdAt: {
    type: Date,
    default: Date.now()
  },
  updatedAt: {
    type: Date,
    default: Date.now()
  }
});
