/* eslint-disable indent */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class ActionTracking extends Document {
  // _id of the object being tracked
  @Prop({ type: Types.ObjectId, required: true, index: true })
  actionObjectId: Types.ObjectId;

  // _id of the tracking target (performer, team,...)
  @Prop({ type: Types.ObjectId, index: true })
  targetId: Types.ObjectId;

  @Prop({ type: Types.ObjectId, index: true })
  inviterId: Types.ObjectId;

  @Prop({
    type: String,
    required: true,
    enum: ['signup', 'subscribe', 'subscribe-team'],
    index: true
  })
  type: String;

  @Prop({ type: String })
  description: String;

  // the url that the person is working on
  @Prop({ type: String })
  actionUrl: String;

  @Prop({ type: String })
  previousUrl: String;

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

export const ActionTrackingSchema = SchemaFactory.createForClass(ActionTracking);
