import { Schema } from 'mongoose';

export const SchoolDistrictSchema = new Schema({
  objectId: { type: Schema.Types.ObjectId, required: true, index: true },
  objectType: String,
  displayName: { type: String, required: true },
  status: { type: String, default: 'pending' },
  createdAt: {
    type: Date,
    default: Date.now()
  },
  updatedAt: {
    type: Date,
    default: Date.now()
  }
});
