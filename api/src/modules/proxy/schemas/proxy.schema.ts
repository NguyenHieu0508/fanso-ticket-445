/* eslint-disable indent */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class Proxy extends Document {
  @Prop({ type: String, required: true, index: true })
  slug: String;

  @Prop({ type: String, required: true })
  targetUrl: String;

  @Prop({ type: String, enum: ['proxy', 'redirect'], default: 'proxy' })
  mode: string;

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

export const ProxySchema = SchemaFactory.createForClass(Proxy);
