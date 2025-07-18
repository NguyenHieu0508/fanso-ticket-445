/* eslint-disable indent */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true, strict: true })
export class TeamInvitation extends Document {
  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  slug: string;

  @Prop({
    type: Types.ObjectId, ref: 'Athlete', required: true
  })
  creatorId: Types.ObjectId;

  @Prop({
    type: Types.ObjectId
  })
  userId: Types.ObjectId;

  @Prop()
  code: string;

  @Prop()
  message: string;

  @Prop()
  educationType: string;

  @Prop()
  education: string;

  @Prop()
  schoolName: string;

  @Prop()
  schoolCity: string;

  @Prop()
  schoolDistrict: string;

  @Prop()
  schoolState: string;

  @Prop()
  schoolCountry: string;

  @Prop()
  sport: string;

  @Prop()
  otherSchoolName: string;

  @Prop({ type: {} })
  college: any;

  @Prop({ enum: ['pending', 'done'], default: 'pending' })
  status: string;

  @Prop({ type: Types.ObjectId })
  logoId: Types.ObjectId;

  @Prop({ type: Types.ObjectId })
  posterId: Types.ObjectId;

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

export const TeamInvitationSchema = SchemaFactory.createForClass(TeamInvitation);
TeamInvitationSchema.index({ creatorId: 1 });
TeamInvitationSchema.index({ createdAt: -1 });
