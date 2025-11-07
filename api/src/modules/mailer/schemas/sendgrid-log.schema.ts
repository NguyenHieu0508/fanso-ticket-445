/* eslint-disable indent */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class SendgridLog extends Document {
  @Prop({ type: String, index: true })
  sgMessageId: String;

  @Prop({ type: String, index: true })
  smtpId: String;

  @Prop({
    type: [{}]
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

export const SendgridLogSchema = SchemaFactory.createForClass(SendgridLog);
