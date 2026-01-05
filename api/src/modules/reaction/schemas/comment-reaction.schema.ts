/* eslint-disable indent */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema({ timestamps: true })
export class CommentReaction extends Document {
  @Prop({
    type: String,
    enum: ['comment']
  })
  objectType: String;

  @Prop({ type: String, required: true })
  content: String;

  @Prop({ type: String, default: 0, index: true })
  order: Number;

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

export const CommentReactionSchema = SchemaFactory.createForClass(CommentReaction);
