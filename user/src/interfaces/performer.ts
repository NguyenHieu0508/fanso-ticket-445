export interface IPerformer {
  _id: string;
  performerId: string;
  name: string;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  phone: string;
  phoneCode: string;
  avatarPath: string;
  avatar: any;
  coverPath: string;
  cover: any;
  gender: string;
  country: string;
  city: string;
  state: string;
  zipcode: string;
  address: string;
  languages: string[];
  categoryIds: string[];
  height: string;
  weight: string;
  bio: string;
  eyes: string;
  sexualOrientation: string;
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
    followers: number;
  };
  isShowStats: boolean;
  score: number;
  bankingInformation: IBanking;
  stripeAccount: any;
  paypalSetting: any;
  blockCountries: IBlockCountries;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  isOnline: number;
  verifiedAccount: boolean;
  verifiedEmail: boolean;
  verifiedDocument: boolean;
  verifiedStripe: boolean;
  submittedDocument: boolean;
  verifyDocumentStatus: string;
  twitterConnected: boolean;
  googleConnected: boolean;
  stripeConnected: boolean;
  stripeStatus?: 'none' | 'pending_setup' | 'active' | 'restricted' | 'rejected';
  lastStripeRequirements?: {
    currently_due?: string[];
    past_due?: string[];
    disabled_reason?: string;
    updatedAt?: Date;
  };
  welcomeVideoId: string;
  welcomeVideoPath: string;
  welcomeVideoName: string;
  activateWelcomeVideo: boolean;
  isBookMarked: boolean;
  isSubscribed: boolean;
  isSuperSubscribed: boolean;
  live: number;
  streamingStatus: string;
  ethnicity: string;
  butt: string;
  hair: string;
  pubicHair: string;
  idVerification: any;
  documentVerification: any;
  bodyType: string;
  dateOfBirth: Date;
  publicChatPrice: number;
  balance: number;
  isPerformer: boolean;
  isFollowed: boolean;
  isFeatured: boolean;
  usedFreeSubscription: boolean;

  sport: any;

  education: any;

  educationInfo: {
    id: string;

    displayName: string;

    nickName: string;

    mascot: string;

    abbreviation: string;

    city: string;

    state: string;

    country: string;

    fullName: string;

    division: string;

    conference: string;

    color1: string;

    color2: string;

    color3: string;

    altName1: string;

    altName2: string;

    altName3: string;
  };

  educationType: string;

  position: string;

  jersey: string;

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

  schoolStateCode: string;

  schoolState: string;

  schoolCountry: string;

  otherSchool: any;

  invitationCode: string;

  stripeInfo: {
    payoutsEnabled: boolean,
    chargesEnabled: boolean,
    detailsSubmitted: boolean,
    currentlyDue: string[],
    type: string,
    business_type: string,
    teamId: string,
    status: string;
  };

  teams: any;

  supportText: string;

  adminSupportText: string;

  tierNameMonthlySupport: string;

  tierNameSuperMonthlySupport: string;

  descriptionSupport: string;

  descriptionSuperSupport: string;

  receiveSupport: string;

  receiveSuperSupport: string;

  isVirtualPerformer: boolean;

  isViaTeam: boolean;

  isCoach: boolean;

  isTeamStaff: boolean;

  editedProfile: boolean;

  hasInvitedUsers: boolean;

  isVirtualMemberOfTeam: boolean;

  canPostContentWithoutVerify: boolean;
  isUploadedAvatar: boolean;

  isUploadedCover: boolean;

  isBlurLockedFeeds: boolean;

  hasTeamRestrictedStripeAccount: boolean;

  boosterVisibility?: string;
}

export interface IBanking {
  firstName: string;
  lastName: string;
  SSN: string;
  bankName: string;
  bankAccount: string;
  bankRouting: string;
  bankSwiftCode: string;
  address: string;
  city: string;
  state: string;
  country: string;
  performerId: string;
}

export interface IPerformerStats {
  totalGrossPrice: number;
  totalSiteCommission: number;
  totalNetPrice: number;
}

export interface IBlockCountries {
  countryCodes: string[];
}

export interface IBlockedByPerformer {
  userId: string;
  description: string;
}

export interface ISchool {
  id: string;

  displayName: string;

  nickName: string;

  mascot: string;

  abbreviation: string;

  city: string;

  state: string;

  country: string;

  fullName: string;

  division: string;

  conference: string;

  color1: string;

  color2: string;

  color3: string;

  altName1: string;

  altName2: string;

  altName3: string;
}

export interface ISport {
  gender?: string;

  sport?: string;

  slug: string;

  is_men: boolean;

  is_women: boolean;

  is_nongendered: boolean;

  season: string;
}
