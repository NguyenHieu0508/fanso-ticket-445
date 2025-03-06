import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class Team extends Document {
  @Prop({
    type: Types.ObjectId, ref: 'Athlete', default: null, index: true
  })
    creatorId?: Types.ObjectId;

  @Prop({ required: true })
    name: string;

  @Prop()
    description: string;

  @Prop()
    educationType: string;

  @Prop()
    education: string;

  @Prop()
    schoolName: string;

  @Prop()
    schoolCity: string;

  @Prop()
    schoolState: string;

  @Prop()
    schoolCountry: string;

  @Prop()
    sport: string;

  // Array of athlete ObjectIds for the roster
  @Prop({ type: [{ type: Types.ObjectId, ref: 'Athlete', required: true }] })
    memberIds: Types.ObjectId[];

  // Array of athlete ObjectIds for the roster
  @Prop({ type: [{ type: Types.ObjectId, ref: 'Athlete' }] })
    virtualMemberIds: Types.ObjectId[];

  // Array of ObjectIds referencing user accounts who are team Owners
  @Prop({ type: [{ type: Types.ObjectId, ref: 'Athlete', required: true }] })
    owners: Types.ObjectId[];

  // Optional reference for Player of the Week, linking to an Athlete
  @Prop({
    type: Types.ObjectId, ref: 'Athlete', default: null, index: true
  })
    playerOfTheWeekId: Types.ObjectId;

  @Prop()
    supportBoxText: string; // Optional support box content, e.g., "Support our team!"

  @Prop()
    subscriptionInfo: string; // Info on how to subscribe/support the team

  @Prop()
    posterId: Types.ObjectId;

  @Prop()
    posterPath: string;

  @Prop()
    logoId: Types.ObjectId;

  @Prop()
    logoPath: string;

  @Prop()
    supportBannerId: Types.ObjectId;

  @Prop()
    supportBannerPath: string;

  @Prop({ type: Number, default: 5 })
    monthlySubscriptionPrice: number;

  @Prop({ type: Number, default: 20 })
    yearlySubscriptionPrice;

  @Prop({
    type: Types.ObjectId, ref: 'Athlete', default: null, index: true
  })
    managerBankAccountId?: Types.ObjectId;

  @Prop({
    type: String, index: true
  })
    stripeAccountId: string; // Shared Stripe Connected Account ID

  @Prop({
    type: String, index: true
  })
    stripeProductId : string;

  @Prop()
    instagram: string;

  @Prop()
    tiktok: string;

  @Prop()
    twitter: string;

  @Prop()
    teamWeb: string;

  @Prop()
    potwContent : string;

  @Prop({ required: true })
    slug: string;

  @Prop({ type: Boolean, default: false })
    isStripeConnected : boolean;

  @Prop({ type: Boolean, default: false })
    hidePOTW : boolean;

  @Prop({ type: Number, default: 0 })
    totalBalance : number;

  @Prop({ type: Number, default: 0 })
    availableBalance : number;

  @Prop({ type: Number, default: 0 })
    pendingBalance : number;

  @Prop({ type: Boolean, default: false })
    verifiedStripe : boolean;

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

export const TeamSchema = SchemaFactory.createForClass(Team);

TeamSchema.index({
  stripeAccountId: 1,
  playerOfTheWeekId: 1,
  managerBankAccountId: 1,
  createdAt: -1
});
