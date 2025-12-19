/* eslint-disable indent */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Moderation extends Document {
  @Prop({ type: Types.ObjectId, required: true, index: true })
  objectId: Types.ObjectId;

  @Prop({
    type: String,
    enum: ['feed', 'comment']
  })
  objectType: String;

  @Prop({ type: Types.ObjectId, index: true })
  sourceId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, index: true })
  moderatorId: Types.ObjectId;

  @Prop({
    type: String,
    index: true,
    enum: ['moderator', 'auto-moderator'],
    default: 'moderator'
  })
  moderatorType: String;

  @Prop({
    type: String,
    index: true,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  })
  status: String;

  // for temporarily save the status of the text
  @Prop({
    type: String,
    index: true,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  })
  textStatus: String;

  @Prop({
    type: String
  })
  notes: String;

  @Prop({
    type: {}
  })
  metadata: any;

  @Prop({
    type: Date,
    default: Date.now()
  })
  createdAt: Date;

  @Prop({
    type: Date,
    default: Date.now()
  })
  updatedAt: Date;
}

export const ModerationSchema = SchemaFactory.createForClass(Moderation);
