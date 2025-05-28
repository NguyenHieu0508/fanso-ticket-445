/* eslint-disable indent */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true, strict: true })
export class BoosterGroup extends Document {
  @Prop({ required: true, index: true })
  sourceId: Types.ObjectId;

  @Prop()
  status: string;

  @Prop({ type: [Types.ObjectId], default: [], _id: false })
  boosterIds: Types.ObjectId[];

  @Prop({ type: [Types.ObjectId], default: [], _id: false })
  pendingBoosterIds: Types.ObjectId[];

  @Prop({ type: [Types.ObjectId], default: [], _id: false })
  virtualBoosterIds: Types.ObjectId[];

  @Prop({ type: [Types.ObjectId], default: [], _id: false })
  userVisitedPageIds: Types.ObjectId[];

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

export const BoosterGroupSchema = SchemaFactory.createForClass(BoosterGroup);
