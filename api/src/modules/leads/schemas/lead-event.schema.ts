/* eslint-disable indent */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class LeadEvent extends Document {
  @Prop({ type: String, required: true })
  name: string;

  @Prop({ type: String, required: true })
  slug: string;

}

export const LeadEventSchema = SchemaFactory.createForClass(LeadEvent);
LeadEventSchema.index({ slug: 1 }, { unique: true });
LeadEventSchema.index({ createdAt: -1 });
