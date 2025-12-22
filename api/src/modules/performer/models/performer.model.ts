import { Document, Types } from 'mongoose';

export class PerformerModel extends Document {
  _id: Types.ObjectId;

  name: string;

  firstName: string;

  lastName: string;

  username: string;

  email: string;

  phone: string;

  phoneCode: string; // international code prefix

  avatarId: Types.ObjectId;

  avatarPath: string;

  coverId: Types.ObjectId;

  coverPath: string;

  idVerificationId: Types.ObjectId;

  documentVerificationId: Types.ObjectId;

  verifiedEmail: boolean;

  verifiedAccount: boolean;

  verifiedDocument: boolean;

  verifiedStripe: boolean;

  submittedDocument: boolean;

  verifyDocumentStatus: string;

  status: string;

  gender: string;

  country: string;

  city: string;

  state: string;

  zipcode: string;

  address: string;

  languages: string[];

  height: string;

  weight: string;

  hair: string;

  butt: string;

  ethnicity: string;

  bio: string;

  eyes: string;

  sexualOrientation: string;

  dateOfBirth: Date;

  bodyType: string;

  isFreeSubscription: boolean;

  durationFreeSubscriptionDays: number;

  monthlyPrice: number;

  monthlySuperPrice: number;

  yearlyPrice: number;

  stats: {
    likes: number;
    subscribers: number;
    views: number;
    totalVideos: number;
    totalPhotos: number;
    totalGalleries: number;
    totalProducts: number;
    totalFeeds: number;
    totalStreamTime: number;
    followers: number;
    following: number;
  };

  isShowStats: boolean;

  // score custom from other info like likes, subscribes, views....
  score: number;

  createdAt: Date;

  updatedAt: Date;

  isOnline: boolean;

  onlineAt: Date;

  offlineAt: Date;

  welcomeVideoId: Types.ObjectId;

  welcomeVideoPath: string;

  activateWelcomeVideo: boolean;

  lastStreamingTime: Date;

  live: number;

  streamingStatus: string;

  twitterConnected: boolean;

  googleConnected: boolean;

  stripeConnected: boolean;

  publicChatPrice: number;

  balance: number;

  commissionPercentage: number;

  isFeatured: boolean;

  categoryIds: Types.ObjectId[];

  education: string;

  educationType: string;

  sport: string;

  position: string;

  jersey: string;

  class: string;

  instagram: string;

  tiktok: string;

  twitter: string;

  personalWeb: string;

  managerName: string;

  company: string;

  managerEmail: string;

  managerPhoneNumber: string;

  schoolName: string;

  previousSchoolName: string;

  schoolCity: string;

  schoolDistrict: string;

  schoolState: string;

  schoolCountry: string;

  invitationCode: string;

  idNumber: string;

  hideAccount: boolean;

  searchField: string;

  stripeAccountId: string;

  isUserAutoFollow: boolean;

  isPerformerAutoFollow: boolean;

  autoFollowNewPerformer: boolean;

  editedProfile: boolean;

  // register via team invitation
  isViaTeam: boolean;

  teamIds: string[];

  teamManageIds: string[];

  schoolRoles: string[];

  supportText: string;

  adminSupportText: string;

  tierNameMonthlySupport: string;

  tierNameSuperMonthlySupport: string;

  descriptionSupport: string;

  descriptionSuperSupport: string;

  receiveSupport: string;

  receiveSuperSupport: string;

  isVirtualPerformer: boolean;

  inviteCode: string;

  parent1Email: string;

  parent2Email: string;

  verifiedBy: string;

  isBlurLockedFeeds: boolean;

  boosterVisibility: string;

  talkjsConversationId: string;
}
