import { Types } from 'mongoose';
import { pick } from 'lodash';
import { FileDto } from 'src/modules/file';
import { SendgridLogDto } from 'src/modules/mailer/dtos';

export class PerformerDto {
  _id: Types.ObjectId;

  name: string;

  firstName: string;

  lastName: string;

  username: string;

  email: string;

  phone: string;

  phoneCode: string; // international code prefix

  status: string;

  avatarId: Types.ObjectId;

  avatarPath: string;

  coverId: Types.ObjectId;

  coverPath: string;

  idVerificationId: Types.ObjectId;

  idVerification?: any;

  documentVerificationId: Types.ObjectId;

  documentVerification?: any;

  verifiedEmail: boolean;

  verifiedAccount: boolean;

  verifiedDocument: boolean;

  verifiedStripe: boolean;

  submittedDocument: boolean;

  verifyDocumentStatus: string;

  isFeatured: boolean;

  twitterConnected: boolean;

  googleConnected: boolean;

  stripeConnected: boolean;

  avatar: string;

  cover: string;

  gender: string;

  country: string;

  city: string;

  state: string;

  zipcode: string;

  address: string;

  languages: string[];

  categoryIds: Types.ObjectId[];

  height: string;

  weight: string;

  bio: string;

  eyes: string;

  hair: string;

  butt: string;

  ethnicity: string;

  sexualOrientation: string;

  isFreeSubscription: boolean;

  durationFreeSubscriptionDays: number;

  monthlyPrice: number;

  monthlySuperPrice: number;

  yearlyPrice: number;

  publicChatPrice: number;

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
    following: number;
    totalStreamTime: number;
  };

  isShowStats: boolean;

  score: number;

  bankingInformation?: any;

  ccbillSetting?: any;

  paypalSetting?: any;

  blockCountries?: any;

  createdAt: Date;

  updatedAt: Date;

  isOnline: boolean;

  welcomeVideoId: Types.ObjectId;

  welcomeVideoPath: string;

  welcomeVideoName: string;

  activateWelcomeVideo: boolean;

  isBookMarked: boolean;

  isSubscribed: boolean;

  lastStreamingTime: Date;

  live: number;

  streamingStatus: string;

  dateOfBirth: Date;

  bodyType: string;

  balance: number;

  isFollowed: boolean;

  commissionPercentage: number;

  educationType: string;

  education: string;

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

  sport: {
    gender?: string;

    sport?: string;

    slug: string;

    is_men: string;

    is_women: string;

    season: string;
  };

  position: string;

  jersey: string;

  instagram: string;

  tiktok: string;

  twitter: string;

  class: string;

  teamRole: string;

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

  invitationCode: string;

  idNumber: string;

  hideAccount: boolean;

  stripeAccountId: string;

  isUserAutoFollow: boolean;

  isPerformerAutoFollow: boolean;

  autoFollowNewPerformer: boolean;

  teamManageIds: string[];

  stripeInfo: any;

  stripeCurrentlyDue: string[];

  stripeRiskReview: string[];

  teamIds: string[];

  schoolRoles: string[];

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

  stripeStatus: string;

  otherSchool: any;

  editedProfile: boolean;

  // register via team invitation
  isViaTeam: boolean;

  hasInvitedUsers: boolean;

  inviteCode: string;

  isVirtualMemberOfTeam: boolean;

  parent1Email: string;

  parent2Email: string;

  canPostContentWithoutVerify: boolean;

  isUploadedAvatar: boolean;

  isUploadedCover: boolean;

  isCoach: boolean;

  isTeamStaff: boolean;

  isBlurLockedFeeds: boolean;

  hasTeamRestrictedStripeAccount: boolean;

  sendgridLog: SendgridLogDto;

  constructor(data: Partial<any>) {
    Object.assign(
      this,
      pick(data, [
        '_id',
        'name',
        'firstName',
        'lastName',
        'username',
        'email',
        'phone',
        'phoneCode',
        'status',
        'avatarId',
        'avatarPath',
        'coverId',
        'coverPath',
        'idVerificationId',
        'idVerification',
        'documentVerificationId',
        'idVerification',
        'documentVerification',
        'gender',
        'country',
        'city',
        'state',
        'zipcode',
        'address',
        'languages',
        'categoryIds',
        'height',
        'weight',
        'bio',
        'eyes',
        'hair',
        'butt',
        'ethnicity',
        'sexualOrientation',
        'isFreeSubscription',
        'durationFreeSubscriptionDays',
        'monthlyPrice',
        'monthlySuperPrice',
        'yearlyPrice',
        'publicChatPrice',
        'stats',
        'isShowStats',
        'score',
        'bankingInformation',
        'ccbillSetting',
        'paypalSetting',
        'commissionSetting',
        'blockCountries',
        'createdAt',
        'updatedAt',
        'verifiedEmail',
        'verifiedAccount',
        'verifiedDocument',
        'verifiedStripe',
        'submittedDocument',
        'verifyDocumentStatus',
        'twitterConnected',
        'googleConnected',
        'stripeConnected',
        'isOnline',
        'welcomeVideoId',
        'welcomeVideoPath',
        'welcomeVideoName',
        'activateWelcomeVideo',
        'isBookMarked',
        'isSubscribed',
        'lastStreamingTime',
        'live',
        'streamingStatus',
        'dateOfBirth',
        'bodyType',
        'balance',
        'isFollowed',
        'commissionPercentage',
        'isFeatured',
        'education',
        'educationInfo',
        'educationType',
        'sport',
        'position',
        'jersey',
        'instagram',
        'tiktok',
        'twitter',
        'teamRole',
        'class',
        'personalWeb',
        'managerName',
        'company',
        'managerEmail',
        'managerPhoneNumber',
        'schoolName',
        'previousSchoolName',
        'schoolCity',
        'schoolDistrict',
        'schoolStateCode',
        'schoolState',
        'schoolCountry',
        'invitationCode',
        'idNumber',
        'hideAccount',
        'stripeAccountId',
        'isUserAutoFollow',
        'isPerformerAutoFollow',
        'autoFollowNewPerformer',
        'stripeInfo',
        'stripeCurrentlyDue',
        'stripeRiskReview',
        'teamIds',
        'teams',
        'teamManageIds',
        'supportText',
        'adminSupportText',
        'tierNameMonthlySupport',
        'tierNameSuperMonthlySupport',
        'descriptionSupport',
        'descriptionSuperSupport',
        'receiveSupport',
        'receiveSuperSupport',
        'isVirtualPerformer',
        'stripeStatus',
        'otherSchool',
        'editedProfile',
        'isViaTeam',
        'schoolRoles',
        'hasInvitedUsers',
        'isVirtualMemberOfTeam',
        'parent1Email',
        'parent2Email',
        'canPostContentWithoutVerify',
        'isUploadedAvatar',
        'isUploadedCover',
        'isCoach',
        'isTeamStaff',
        'inviteCode',
        'isBlurLockedFeeds',
        'hasTeamRestrictedStripeAccount',
        'sendgridLog'
      ])
    );
  }

  toResponse(includePrivateInfo = false, isAdmin = false) {
    const publicInfo = {
      _id: this._id,
      name: this.getName(),
      avatar: FileDto.getPublicUrl(this.avatarPath),
      cover: FileDto.getPublicUrl(this.coverPath),
      username: this.username,
      gender: this.gender,
      country: this.country,
      stats: this.stats,
      isShowStats: this.isShowStats,
      isOnline: this.isOnline,
      welcomeVideoPath: FileDto.getPublicUrl(this.welcomeVideoPath),
      welcomeVideoName: this.welcomeVideoName,
      activateWelcomeVideo: this.activateWelcomeVideo,
      verifiedAccount: this.verifiedAccount,
      isSubscribed: this.isSubscribed,
      lastStreamingTime: this.lastStreamingTime,
      live: this.live,
      streamingStatus: this.streamingStatus,
      dateOfBirth: this.dateOfBirth,
      isFreeSubscription: this.isFreeSubscription,
      durationFreeSubscriptionDays: this.durationFreeSubscriptionDays,
      monthlyPrice: this.monthlyPrice,
      monthlySuperPrice: this.monthlySuperPrice,
      yearlyPrice: this.yearlyPrice,
      publicChatPrice: this.publicChatPrice,
      height: this.height,
      weight: this.weight,
      hair: this.hair,
      butt: this.butt,
      ethnicity: this.ethnicity,
      bio: this.bio,
      eyes: this.eyes,
      bodyType: this.bodyType,
      sexualOrientation: this.sexualOrientation,
      isPerformer: true,
      isFollowed: this.isFollowed,
      isFeatured: this.isFeatured,
      sport: this.sport,
      education: this.education,
      educationInfo: this.educationInfo,
      educationType: this.educationType,
      position: this.position,
      jersey: this.jersey,
      instagram: this.instagram,
      tiktok: this.tiktok,
      twitter: this.twitter,
      class: this.class,
      teamRole: this.teamRole,
      personalWeb: this.personalWeb,
      managerName: this.managerName,
      company: this.company,
      managerEmail: this.managerEmail,
      managerPhoneNumber: this.managerPhoneNumber,
      schoolName: this.schoolName,
      previousSchoolName: this.previousSchoolName,
      schoolCity: this.schoolCity,
      schoolDistrict: this.schoolDistrict,
      schoolStateCode: this.schoolStateCode,
      schoolState: this.schoolState,
      schoolCountry: this.schoolCountry,
      invitationCode: this.invitationCode,
      stripeCurrentlyDue: this.stripeCurrentlyDue,
      stripeRiskReview: this.stripeRiskReview,
      teams: this.teams,
      teamManageIds: this.teamManageIds,
      supportText: this.supportText,
      adminSupportText: this.adminSupportText,
      tierNameMonthlySupport: this.tierNameMonthlySupport,
      tierNameSuperMonthlySupport: this.tierNameSuperMonthlySupport,
      descriptionSupport: this.descriptionSupport,
      descriptionSuperSupport: this.descriptionSuperSupport,
      receiveSupport: this.receiveSupport,
      receiveSuperSupport: this.receiveSuperSupport,
      isVirtualPerformer: this.isVirtualPerformer,
      otherSchool: this.otherSchool,
      schoolRoles: this.schoolRoles,
      isBlurLockedFeeds: this.isBlurLockedFeeds
    };
    const privateInfo = {
      firstName: this.firstName,
      lastName: this.lastName,
      balance: this.balance,
      twitterConnected: this.twitterConnected,
      googleConnected: this.googleConnected,
      verifiedEmail: this.verifiedEmail,
      verifiedDocument: this.verifiedDocument,
      verifiedStripe: this.verifiedStripe,
      submittedDocument: this.submittedDocument,
      verifyDocumentStatus: this.verifyDocumentStatus,
      email: this.email,
      phone: this.phone,
      phoneCode: this.phoneCode,
      status: this.status,
      blockCountries: this.blockCountries,
      city: this.city,
      state: this.state,
      zipcode: this.zipcode,
      address: this.address,
      languages: this.languages,
      categoryIds: this.categoryIds,
      idVerificationId: this.idVerificationId,
      idVerification: this.idVerification,
      documentVerificationId: this.documentVerificationId,
      documentVerification: this.documentVerification,
      bankingInformation: this.bankingInformation,
      welcomeVideoId: this.welcomeVideoId,
      paypalSetting: this.paypalSetting,
      stripeConnected: this.stripeConnected,
      idNumber: this.idNumber,
      hideAccount: this.hideAccount,
      stripeAccountId: this.stripeAccountId,
      isUserAutoFollow: this.isUserAutoFollow,
      isPerformerAutoFollow: this.isPerformerAutoFollow,
      autoFollowNewPerformer: this.autoFollowNewPerformer,
      stripeInfo: this.stripeInfo,
      teamIds: this.teamIds,
      stripeStatus: this.stripeStatus,
      otherSchool: this.otherSchool,
      isViaTeam: this.isViaTeam,
      editedProfile: this.editedProfile,
      hasInvitedUsers: this.hasInvitedUsers,
      parent1Email: this.parent1Email,
      parent2Email: this.parent2Email,
      canPostContentWithoutVerify: this.canPostContentWithoutVerify,
      isUploadedAvatar: this.isUploadedAvatar,
      isUploadedCover: this.isUploadedCover,
      isCoach: this.isCoach,
      isTeamStaff: this.isTeamStaff,
      hasTeamRestrictedStripeAccount: this.hasTeamRestrictedStripeAccount,
      sendgridLog: this.sendgridLog,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };

    if (isAdmin) {
      return {
        ...publicInfo,
        ...privateInfo,
        ccbillSetting: this.ccbillSetting,
        commissionPercentage: this.commissionPercentage
      };
    }

    if (!includePrivateInfo) {
      return publicInfo;
    }

    return {
      ...publicInfo,
      ...privateInfo
    } as any;
  }

  getName() {
    if (this.name) return this.name;
    return [this.firstName || '', this.lastName || ''].join(' ');
  }

  toSearchResponse() {
    return {
      _id: this._id,
      name: this.getName(),
      avatar: FileDto.getPublicUrl(this.avatarPath),
      cover: FileDto.getPublicUrl(this.coverPath),
      country: this.country,
      username: this.username,
      email: this.email,
      phone: this.phone,
      firstName: this.firstName,
      lastName: this.lastName,
      gender: this.gender,
      stats: this.stats,
      isShowStats: this.isShowStats,
      score: this.score,
      isOnline: this.isOnline,
      isFreeSubscription: this.isFreeSubscription,
      durationFreeSubscriptionDays: this.durationFreeSubscriptionDays,
      verifiedAccount: this.verifiedAccount,
      live: this.live,
      streamingStatus: this.streamingStatus,
      isFollowed: this.isFollowed,
      dateOfBirth: this.dateOfBirth,
      isFeatured: this.isFeatured,
      sport: this.sport,
      education: this.education,
      educationInfo: this.educationInfo,
      educationType: this.educationType,
      schoolName: this.schoolName,
      previousSchoolName: this.previousSchoolName,
      schoolCity: this.schoolCity,
      schoolDistrict: this.schoolDistrict,
      schoolStateCode: this.schoolStateCode,
      schoolState: this.schoolState,
      schoolCountry: this.schoolCountry,
      teams: this.teams,
      isVirtualPerformer: this.isVirtualPerformer,
      height: this.height,
      jersey: this.jersey,
      position: this.position,
      class: this.class,
      teamRole: this.teamRole,
      schoolRoles: this.schoolRoles
    } as any;
  }

  // to do
  toPublicResponse() {
    return this.toSearchResponse();
  }

  toPublicDetailsResponse() {
    return {
      _id: this._id,
      name: this.getName(),
      avatar: FileDto.getPublicUrl(this.avatarPath),
      cover: FileDto.getPublicUrl(this.coverPath),
      username: this.username,
      status: this.status,
      gender: this.gender,
      firstName: this.firstName,
      lastName: this.lastName,
      country: this.country,
      city: this.city,
      state: this.state,
      zipcode: this.zipcode,
      address: this.address,
      languages: this.languages,
      categoryIds: this.categoryIds,
      height: this.height,
      weight: this.weight,
      bio: this.bio,
      eyes: this.eyes,
      hair: this.hair,
      butt: this.butt,
      ethnicity: this.ethnicity,
      sexualOrientation: this.sexualOrientation,
      isFreeSubscription: this.isFreeSubscription,
      durationFreeSubscriptionDays: this.durationFreeSubscriptionDays,
      monthlyPrice: this.monthlyPrice,
      monthlySuperPrice: this.monthlySuperPrice,
      yearlyPrice: this.yearlyPrice,
      publicChatPrice: this.publicChatPrice,
      stats: this.stats,
      isShowStats: this.isShowStats,
      score: this.score,
      blockCountries: this.blockCountries,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      isOnline: this.isOnline,
      welcomeVideoId: this.welcomeVideoId,
      welcomeVideoPath: FileDto.getPublicUrl(this.welcomeVideoPath),
      activateWelcomeVideo: this.activateWelcomeVideo,
      verifiedAccount: this.verifiedAccount,
      verifiedStripe: this.verifiedStripe,
      submittedDocument: this.submittedDocument,
      verifyDocumentStatus: this.verifyDocumentStatus,
      isBookMarked: this.isBookMarked,
      isSubscribed: this.isSubscribed,
      lastStreamingTime: this.lastStreamingTime,
      live: this.live,
      streamingStatus: this.streamingStatus,
      dateOfBirth: this.dateOfBirth,
      bodyType: this.bodyType,
      isPerformer: true,
      isFollowed: this.isFollowed,
      isFeatured: this.isFeatured,
      education: this.education,
      educationInfo: this.educationInfo,
      educationType: this.educationType,
      sport: this.sport,
      position: this.position,
      jersey: this.jersey,
      class: this.class,
      teamRole: this.teamRole,
      instagram: this.instagram,
      tiktok: this.tiktok,
      twitter: this.twitter,
      managerName: this.managerName,
      company: this.company,
      managerEmail: this.managerEmail,
      previousSchoolName: this.previousSchoolName,
      schoolName: this.schoolName,
      schoolCity: this.schoolCity,
      schoolDistrict: this.schoolDistrict,
      schoolStateCode: this.schoolStateCode,
      schoolState: this.schoolState,
      schoolCountry: this.schoolCountry,
      personalWeb: this.personalWeb,
      stripeConnected: this.stripeConnected,
      stripeCurrentlyDue: this.stripeCurrentlyDue,
      stripeRiskReview: this.stripeRiskReview,
      stripeInfo: this.stripeInfo,
      teams: this.teams,
      teamManageIds: this.teamManageIds,
      supportText: this.supportText,
      adminSupportText: this.adminSupportText,
      tierNameMonthlySupport: this.tierNameMonthlySupport,
      tierNameSuperMonthlySupport: this.tierNameSuperMonthlySupport,
      descriptionSupport: this.descriptionSupport,
      descriptionSuperSupport: this.descriptionSuperSupport,
      receiveSupport: this.receiveSupport,
      receiveSuperSupport: this.receiveSuperSupport,
      hasInvitedUsers: this.hasInvitedUsers,
      isViaTeam: this.isViaTeam,
      isVirtualMemberOfTeam: this.isVirtualMemberOfTeam,
      isUploadedAvatar: this.isUploadedAvatar,
      isUploadedCover: this.isUploadedCover,
      schoolRoles: this.schoolRoles,
      isBlurLockedFeeds: this.isBlurLockedFeeds
    } as any;
  }
}
