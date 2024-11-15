import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Team extends Document {
  @Prop({ required: true })
    name: string;

  @Prop()
    description: string;

  // Array of athlete ObjectIds for the roster
  @Prop({ type: [{ type: Types.ObjectId, ref: 'Athlete' }] })
    memberIds: Types.ObjectId[];

  // Array of ObjectIds referencing user accounts who are team Owners
  @Prop({ type: [{ type: Types.ObjectId, ref: 'Athlete' }] })
    owners: Types.ObjectId[];

  // Optional reference for Player of the Week, linking to an Athlete
  @Prop({ type: Types.ObjectId, ref: 'Athlete', default: null })
    playerOfTheWeek: Types.ObjectId;

  @Prop()
    supportBoxText: string; // Optional support box content, e.g., "Support our team!"

  @Prop()
    subscriptionInfo: string; // Info on how to subscribe/support the team

  @Prop()
    posterId: Types.ObjectId;

  @Prop()
    posterPath: string;

  @Prop()
    subscriptionPrice: number;
}

export const TeamSchema = SchemaFactory.createForClass(Team);
