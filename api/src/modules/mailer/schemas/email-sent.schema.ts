/* eslint-disable indent */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class EmailSent extends Document {
  @Prop({
    type: String, required: true, index: true
  })
  senderEmail: String;

  @Prop({
    type: String, required: true, index: true
  })
  recipientEmail: String;

  @Prop({ type: Types.ObjectId, index: true })
  templateId: Types.ObjectId;

  @Prop({ type: String, required: true, index: true })
  queuedId: String;

  @Prop({ type: String, index: true, enum: ['add-roster'] })
  type: String;

  @Prop({ type: Types.ObjectId, index: true })
  teamId: Types.ObjectId;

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

export const EmailSentSchema = SchemaFactory.createForClass(EmailSent);
