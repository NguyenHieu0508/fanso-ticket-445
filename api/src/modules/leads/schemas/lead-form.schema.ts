/* eslint-disable indent */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class LeadForm extends Document {
  @Prop({ type: String })
  firstName: string;

  @Prop({ type: String })
  lastName: string;

  @Prop({ type: String })
  email: string;

  @Prop({ type: String, required: true })
  phone: string;

  @Prop({ type: String })
  school: string;

  @Prop({ type: String })
  teamName: string;

  @Prop({ type: String })
  eventName: string;

}

export const LeadFormSchema = SchemaFactory.createForClass(LeadForm);
LeadFormSchema.index({ createdAt: -1 });
LeadFormSchema.index({ email: 1 });
