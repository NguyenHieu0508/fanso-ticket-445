import { Schema } from 'mongoose';

export const SchoolDistrictSchema = new Schema({
  name: { type: String, required: true },
  state: { type: String, required: true },
  website: String,
  stateLeadId: String,
  leadId: { type: Number, required: true },
  createdAt: {
    type: Date,
    default: Date.now()
  },
  updatedAt: {
    type: Date,
    default: Date.now()
  }
});
