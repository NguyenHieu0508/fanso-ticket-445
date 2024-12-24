import { Schema } from 'mongoose';

export const SubscriptionTeamPlanSchema = new Schema({
  teamId: {
    type: Schema.Types.ObjectId
  },
  paymentGateway: {
    type: String,
    default: 'stripe'
  },
  subscriptionType: {
    type: String,
    enum: ['free_subscription', 'monthly_subscription_team', 'yearly_subscription_team']
  },
  price: {
    type: Number,
    default: 0
  },
  planId: {
    type: String
  },
  metaData: {
    type: Schema.Types.Mixed
  },
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now }
});

SubscriptionTeamPlanSchema.index({
  teamId: 1,
  planId: 1,
  subscriptionType: 1
});
