import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema({ timestamps: true })
export class TeamRole extends Document {
  @Prop({
    type: Types.ObjectId, ref: 'Team', default: null, index: true
  })
    teamId: Types.ObjectId;

  // athleteId
  @Prop({
    type: Types.ObjectId, ref: 'Performer', default: null, index: true
  })
    userId: Types.ObjectId;

  @Prop({
    type: String, default: null, index: true
  })
    role: String;

  @Prop({ type: Boolean, default: false })
    isCreator : boolean;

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

export const TeamRoleSchema = SchemaFactory.createForClass(TeamRole);

TeamRoleSchema.index({
  teamId: 1,
  userId: 1,
  role: 1,
  createdAt: -1
});
