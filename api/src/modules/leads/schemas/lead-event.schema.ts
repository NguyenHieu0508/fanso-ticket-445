/* eslint-disable indent */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class LeadEvent extends Document {
  @Prop({ type: String, required: true })
  name: String;

  @Prop({ type: String, required: true })
  slug: String;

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

export const LeadEventSchema = SchemaFactory.createForClass(LeadEvent);
