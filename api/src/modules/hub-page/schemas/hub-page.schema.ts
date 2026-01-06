/* eslint-disable indent */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class HubPage extends Document {
  @Prop({ type: String, required: true, index: true })
  slug: String;

  @Prop({ type: String, required: true })
  targetUrl: String;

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

export const HubPageSchema = SchemaFactory.createForClass(HubPage);
