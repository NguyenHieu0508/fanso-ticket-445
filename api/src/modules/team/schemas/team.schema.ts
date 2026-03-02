/* eslint-disable indent */
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types, Schema as MongooseSchema } from 'mongoose';

@Schema({ timestamps: true, strict: true })
export class Team extends Document {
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
  schoolDistrict: string;

  @Prop()
  schoolStateCode: string;

  @Prop()
  schoolState: string;

  @Prop()
  schoolCountry: string;

  @Prop()
  sport: string;

  // Array of athlete ObjectIds for the roster
  @Prop({
    type: [{ type: Types.ObjectId, _id: false }],
    set: (ids: (string | Types.ObjectId)[]) => ids.map((id) => (id instanceof Types.ObjectId ? id : new Types.ObjectId(id)))
  })
  memberIds: Types.ObjectId[];

  // Array of non-user ObjectIds for the roster
  @Prop({
    type: [{ type: Types.ObjectId, _id: false }],
    set: (ids: (string | Types.ObjectId)[]) => ids.map((id) => (id instanceof Types.ObjectId ? id : new Types.ObjectId(id)))
  })
  virtualMemberIds: Types.ObjectId[];

  @Prop({
    type: [{ type: Types.ObjectId, _id: false }],
    set: (ids: (string | Types.ObjectId)[]) => ids.map((id) => (id instanceof Types.ObjectId ? id : new Types.ObjectId(id)))
  })
  pendingMemberIds: Types.ObjectId[];

  // Array of ObjectIds referencing user accounts who are team Owners
  @Prop({
    type: [{ type: Types.ObjectId, _id: false }],
    set: (ids: (string | Types.ObjectId)[]) => ids.map((id) => (id instanceof Types.ObjectId ? id : new Types.ObjectId(id)))
  })
  owners: Types.ObjectId[];

  // Optional reference for Player of the Week, linking to an Athlete
  @Prop({
    type: Types.ObjectId, ref: 'Performer', default: null
  })
  playerOfTheWeekId: Types.ObjectId;

  @Prop()
  supportBoxText: string; // Optional support box content, e.g., "Support our team!"

  @Prop()
  subscriptionInfo: string; // Info on how to subscribe/support the team

  @Prop({ type: Types.ObjectId })
  posterId: Types.ObjectId;

  @Prop()
  posterPath: string;

  @Prop()
  logoPath: string;

  @Prop({ type: Types.ObjectId })
  logoId: Types.ObjectId;

  @Prop({ type: Types.ObjectId })
  supportBannerId: Types.ObjectId;

  @Prop()
  supportBannerPath: string;

  @Prop({ type: Number, default: 10 })
  monthlySubscriptionPrice: number;

  @Prop({ type: Number, default: 100 })
  yearlySubscriptionPrice: number;

  @Prop({
    type: Types.ObjectId, ref: 'Athlete', default: null
  })
  creatorId?: Types.ObjectId;
  // team creator

  @Prop({
    type: String
  })
  stripeAccountId: string; // Shared Stripe Connected Account ID

  @Prop({
    type: String
  })
  stripeProductId: string;

  @Prop()
  instagram: string;

  @Prop()
  tiktok: string;

  @Prop()
  twitter: string;

  @Prop()
  teamWeb: string;

  @Prop()
  potwContent: string;

  @Prop({ required: true })
  slug: string;

  @Prop({ type: Boolean, default: false })
  isStripeConnected: boolean;

  @Prop({
    type: String,
    enum: ['none', 'pending_setup', 'active', 'restricted', 'rejected', 'closed'],
    default: 'none',
    index: true
  })
  stripeStatus: string;

  @Prop({
    type: MongooseSchema.Types.Mixed,
    default: null
  })
  lastStripeRequirements: any;

  @Prop({ type: Boolean, default: false })
  hidePOTW: boolean;

  @Prop({ type: Number, default: 0 })
  totalBalance: number;

  @Prop({ type: Number, default: 0 })
  availableBalance: number;

  @Prop({ type: Number, default: 0 })
  pendingBalance: number;

  @Prop({ type: Boolean, default: false })
  verifiedStripe: boolean;

  @Prop({ type: Boolean, default: false })
  isVirtualTeam: boolean;

  @Prop({ type: Boolean, default: false })
  manualModerationAllPosts: boolean;

  @Prop({ type: String, default: 'hidden' }) // public, boosters, hidden
  boosterVisibility: string;

  @Prop({ type: Boolean, default: true })
  showComments: boolean;

  @Prop({ type: Boolean, default: true })
  allowDMs: boolean;

  @Prop({ type: String, default: 'coaches' }) // coaches, coaches_and_poster
  commentModerationAccess: string;

  @Prop({ type: Boolean, default: true })
  allowAthleteGoLive: boolean;

  @Prop({ type: Boolean, default: true })
  isRosterEditable: boolean;

  @Prop({ type: String })
  talkjsConversationId: string;

  @Prop({ type: Number, default: 0.2 })
  commission: number;

  /*
    College and Other schools will be posted immediately if passes AI.
    High school will be posted after the coach approves.
  */
  @Prop({
    type: String,
    enum: ['post_if_ai_passed', 'manual_moderation'],
    default(this: any) {
      if (['College', 'Other'].includes(this.educationType)) {
        return 'post_if_ai_passed';
      }
      return 'manual_moderation';
    }
  })
  moderationMode: string;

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

TeamSchema.index({ slug: 1 }, { unique: true });
TeamSchema.index({ stripeAccountId: 1 });
TeamSchema.index({ playerOfTheWeekId: 1 });
TeamSchema.index({ creatorId: 1 });
TeamSchema.index({ createdAt: -1 });
