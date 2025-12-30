/* eslint-disable indent */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class TeamSchedule extends Document {
  @Prop({
    type: Types.ObjectId, ref: 'Team', index: true
  })
  sourceId: Types.ObjectId;

  @Prop({
    type: String
  })
  schoolName: String;

  @Prop({
    type: String
  })
  location: String;

  @Prop({
    type: Date
  })
  matchAt: Date;

  @Prop({
    type: String
  })
  time: String;

  @Prop({
    type: String
  })
  score: String;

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

export const TeamScheduleSchema = SchemaFactory.createForClass(TeamSchedule);
