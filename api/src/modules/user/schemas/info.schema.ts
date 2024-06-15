import * as mongoose from 'mongoose';

export const infoSchema = new mongoose.Schema({
  name: { type: String },
  email: {
    type: String,
    lowercase: true,
    trim: true,
    // uniq if not null
    sparse: true
  },
  sport: {
    type: String
  },
  school: {
    type: String
  },
  phone: {
    type: String
  },
  sendTexts: {
    type: Boolean
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

export const InfoSchema = infoSchema;
