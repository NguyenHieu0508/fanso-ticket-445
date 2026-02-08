/* eslint-disable indent */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class LeadForm extends Document {
  @Prop({ type: String })
  firstName: String;

  @Prop({ type: String })
  lastName: String;

  @Prop({ type: String })
  email: String;

  @Prop({ type: String, required: true })
  phone: String;

  @Prop({ type: String })
  school: String;

  @Prop({ type: String })
  teamName: String;

  @Prop({ type: String })
  eventName: String;

}

export const LeadFormSchema = SchemaFactory.createForClass(LeadForm);
LeadFormSchema.index({ createdAt: -1 });
LeadFormSchema.index({ email: 1 });
