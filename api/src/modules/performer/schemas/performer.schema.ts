import * as mongoose from 'mongoose';
import {
  GROUP_CHAT, OFFLINE, PRIVATE_CHAT, PUBLIC_CHAT
} from 'src/modules/stream/constant';

const performerSchema = new mongoose.Schema({
  name: {
    type: String,
    index: true
  },
  username: {
    type: String,
    index: true,
    unique: true,
    trim: true,
    // uniq if not null
    sparse: true
  },
  email: {
    type: String,
    index: true,
    unique: true,
    lowercase: true,
    trim: true,
    // uniq if not null
    sparse: true
  },
  parent1Email: {
    type: String,
    lowercase: true,
    trim: true
  },
  parent2Email: {
    type: String,
    lowercase: true,
    trim: true
  },
  status: {
    type: String,
    index: true
  },
  firstName: String,
  lastName: String,
  dateOfBirth: {
    type: Date
  },
  bodyType: {
    type: String
  },
  phone: {
    type: String
  },
  phoneCode: String, // international code prefix
  avatarId: {
    type: mongoose.Schema.Types.ObjectId
  },
  avatarPath: String,
  coverId: {
    type: mongoose.Schema.Types.ObjectId
  },
  coverPath: String,
  idVerificationId: {
    type: mongoose.Schema.Types.ObjectId
  },
  documentVerificationId: {
    type: mongoose.Schema.Types.ObjectId
  },
  welcomeVideoId: {
    type: mongoose.Schema.Types.ObjectId
  },
  welcomeVideoPath: {
    type: String
  },
  activateWelcomeVideo: {
    type: Boolean,
    default: false
  },
  verifiedEmail: {
    type: Boolean,
    default: false
  },
  verifiedAccount: {
    type: Boolean,
    default: false
  },
  verifiedDocument: {
    type: Boolean,
    default: false,
    index: true
  },
  verifiedStripe: {
    type: Boolean,
    default: false
  },
  submittedDocument: {
    type: Boolean,
    default: false
  },
  // Once verifyDocumentStatus is "verified" , account done identity with stripe.
  verifyDocumentStatus: {
    type: String
  },
  gender: {
    type: String
  },
  country: {
    type: String
  },
  city: String,
  state: String,
  zipcode: String,
  address: String,
  languages: [
    {
      type: String,
      _id: false
    }
  ],
  categoryIds: [
    {
      type: mongoose.Schema.Types.ObjectId,
      _id: false,
      index: true
    }
  ],
  height: {
    type: String
  },
  weight: {
    type: String
  },
  bio: String,
  eyes: {
    type: String
  },
  hair: {
    type: String
  },
  butt: {
    type: String
  },
  ethnicity: {
    type: String
  },
  sexualOrientation: {
    type: String
  },
  isFreeSubscription: {
    type: Boolean,
    default: true,
    index: true
  },
  durationFreeSubscriptionDays: {
    type: Number,
    default: 1
  },
  monthlyPrice: {
    type: Number,
    default: 5
  },
  monthlySuperPrice: {
    type: Number,
    default: 20
  },
  yearlyPrice: {
    type: Number,
    default: 20
  },
  publicChatPrice: {
    type: Number,
    default: 1
  },
  stats: {
    likes: {
      type: Number,
      default: 0
    },
    subscribers: {
      type: Number,
      default: 0
    },
    followers: {
      type: Number,
      default: 0
    },
    following: {
      type: Number,
      default: 0
    },
    views: {
      type: Number,
      default: 0
    },
    totalVideos: {
      type: Number,
      default: 0
    },
    totalPhotos: {
      type: Number,
      default: 0
    },
    totalGalleries: {
      type: Number,
      default: 0
    },
    totalProducts: {
      type: Number,
      default: 0
    },
    totalFeeds: {
      type: Number,
      default: 0
    },
    totalStreamTime: {
      type: Number,
      default: 0
    }
  },
  isShowStats: {
    type: Boolean,
    default: false
  },
  score: {
    type: Number,
    default: 0
  },
  isOnline: {
    type: Number,
    default: 0
  },
  onlineAt: {
    type: Date
  },
  offlineAt: {
    type: Date
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  },
  lastStreamingTime: Date,
  live: {
    type: Number,
    default: 0
  },
  streamingStatus: {
    type: String,
    enum: [PUBLIC_CHAT, PRIVATE_CHAT, GROUP_CHAT, OFFLINE],
    default: OFFLINE
  },
  twitterConnected: {
    type: Boolean,
    default: false
  },
  googleConnected: {
    type: Boolean,
    default: false
  },
  stripeConnected: {
    type: Boolean,
    default: false
  },
  stripeStatus: {
    type: String,
    enum: ['none', 'pending_setup', 'active', 'restricted', 'rejected', 'closed'],
    default: 'none',
    index: true
  },
  lastStripeRequirements: {
    type: mongoose.Schema.Types.Mixed,
    default: null
  },
  balance: {
    type: Number,
    default: 0
  },
  commissionPercentage: {
    type: Number,
    default: 0
  },
  isFeatured: {
    type: Boolean,
    default: false,
    index: true
  },
  education: {
    type: String
  },
  sport: {
    type: String
  },
  jersey: {
    type: String
  },
  position: {
    type: String
  },
  instagram: {
    type: String
  },
  tiktok: {
    type: String
  },
  twitter: {
    type: String
  },
  personalWeb: {
    type: String
  },
  managerName: {
    type: String
  },
  company: {
    type: String
  },
  managerEmail: {
    type: String
  },
  managerPhoneNumber: {
    type: String
  },
  schoolName: {
    type: String
  },
  previousSchoolName: {
    type: String
  },
  schoolCity: {
    type: String
  },
  schoolDistrict: {
    type: String
  },
  schoolStateCode: {
    type: String
  },
  schoolState: {
    type: String
  },
  schoolCountry: {
    type: String
  },
  invitationCode: {
    type: String
  },
  idNumber: {
    type: String
  },
  hideAccount: {
    type: Boolean,
    default: false,
    index: true
  },
  searchField: {
    type: String
  },
  stripeAccountId: {
    type: String,
    index: true
  },
  // we have lists follow , be followed by new users ,athletes
  isUserAutoFollow: {
    type: Boolean,
    default: false
  },
  isPerformerAutoFollow: {
    type: Boolean,
    default: false
  },
  autoFollowNewPerformer: {
    type: Boolean,
    default: false
  },
  teamIds: [
    {
      type: mongoose.Schema.Types.ObjectId,
      _id: false
    }
  ],
  teamManageIds: [
    {
      type: mongoose.Schema.Types.ObjectId,
      _id: false
    }
  ],
  adminSupportText: {
    type: String
  },
  supportText: {
    type: String
  },
  tierNameMonthlySupport: {
    type: String
  },
  tierNameSuperMonthlySupport: {
    type: String
  },
  descriptionSupport: {
    type: String
  },

  descriptionSuperSupport: {
    type: String
  },
  receiveSupport: {
    type: String
  },
  receiveSuperSupport: {
    type: String
  },
  isVirtualPerformer: {
    type: Boolean
  },
  educationType: {
    type: String
  },
  class: {
    type: String
  },
  inviteCode: {
    type: String
  },
  editedProfile: {
    type: Boolean,
    default: false
  },
  // register via team invitation
  isViaTeam: {
    type: Boolean,
    default: false
  },
  schoolRoles: [
    {
      type: String
    }
  ],
  verifiedBy: {
    type: String
  },
  isBlurLockedFeeds: {
    type: Boolean,
    default: false
  },
  boosterVisibility: {
    type: String,
    default: 'hidden'
  },
  talkjsConversationId: {
    type: String
  }
});

performerSchema.pre<any>('updateOne', async function preUpdateOne(next) {
  const model = await this.model.findOne(this.getQuery());
  if (!model) return next();
  const { stats } = model;
  if (!stats) {
    return next();
  }
  const score = (stats.subscribers || 0) * 3 + (stats.likes || 0) * 2 + (stats.views || 0);
  model.score = score || 0;
  await model.save();
  return next();
});

export const PerformerSchema = performerSchema;
