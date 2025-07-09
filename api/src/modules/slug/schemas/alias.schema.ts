import { Schema, Types } from 'mongoose';

export const AliasSchema = new Schema({
  entityType: {
    type: String,
    enum: ['school', 'athlete', 'college', 'district'],
    required: true
  },
  entityId: {
    type: Types.ObjectId,
    required: true,
    index: true
  },
  slug: {
    type: String,
    required: true,
    unique: true, // mỗi slug chỉ có một
    index: true
  },
  isPrimary: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});
