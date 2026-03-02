import { Types } from 'mongoose';
import { pick } from 'lodash';
import { PerformerDto } from 'src/modules/performer/dtos';
import { FileDto } from 'src/modules/file';

export class TeamDto {
  _id: Types.ObjectId;

  name: string;

  description?: string;

  memberIds: string[];

  virtualMemberIds: Types.ObjectId[];

  member: PerformerDto[];

  owners: string[];

  playerOfTheWeekId?: Types.ObjectId;

  playerOfTheWeek?: Object;

  supportBoxText?: string;

  monthlySubscriptionPrice?: number;

  yearlySubscriptionPrice?: number;

  commission?: number;

  subscriptionInfo?: string;

  poster: Object;

  posterId?: Types.ObjectId;

  logo: Object;

  logoId?: Types.ObjectId;

  logoPath: string;

  posterPath: string;

  supportBanner: Object;

  supportBannerId?: Types.ObjectId;

  creatorId?: Types.ObjectId;

  coachIds?: Types.ObjectId[];

  hidePOTW: boolean;

  managerBankAccount?: Object;

  instagram?: string;

  tiktok?: string;

  twitter?: string;

  teamWeb?: string;

  isTeamSubscribed: boolean;

  isTeamMember: boolean;

  isStripeConnected: boolean;

  potwContent?: string;

  slug: string;

  totalBalance: number;

  availableBalance: number;

  pendingBalance: number;

  schoolName: string;

  schoolCity: string;

  schoolDistrict: string;

  schoolState: string;

  schoolStateCode: string;

  schoolCountry: string;

  educationType: string;

  education: any;

  sport: any;

  stripeAccountId: string;

  stripeInfo: any;

  otherSchool: any;

  virtualMembers: PerformerDto[];

  members: PerformerDto[];

  pendingMemberIds: Types.ObjectId[];

  pendingMembers: PerformerDto[];

  isVirtualTeam: boolean;

  manualModerationAllPosts: boolean;

  boosterVisibility: string;

  showComments: boolean;

  allowDMs: boolean;

  allowAthleteGoLive: boolean;

  totalFeedPendingModerate: number;

  createdAt: Date;

  updatedAt: Date;

  talkjsConversationId: string;

  coaches: PerformerDto[];

  commentModerationAccess: string;

  isRosterEditable: boolean;

  moderationMode: string;

  constructor(data: any) {
    data
      && Object.assign(
        this,
        pick(data, [
          '_id',
          'name',
          'description',
          'memberIds',
          'virtualMemberIds',
          'member',
          'owners',
          'playerOfTheWeekId',
          'supportBoxText',
          'monthlySubscriptionPrice',
          'yearlySubscriptionPrice',
          'commission',
          'subscriptionInfo',
          'poster',
          'posterId',
          'logo',
          'logoId',
          'logoPath',
          'posterPath',
          'supportBanner',
          'supportBannerId',
          'playerOfTheWeek',
          'creatorId',
          'coachIds',
          'hidePOTW',
          'managerBankAccount',
          'instagram',
          'tiktok',
          'twitter',
          'teamWeb',
          'isTeamSubscribed',
          'isTeamMember',
          'isStripeConnected',
          'potwContent',
          'slug',
          'totalBalance',
          'availableBalance',
          'pendingBalance',
          'schoolName',
          'schoolCity',
          'schoolDistrict',
          'schoolState',
          'schoolStateCode',
          'schoolCountry',
          'educationType',
          'education',
          'sport',
          'stripeAccountId',
          'stripeInfo',
          'otherSchool',
          'virtualMembers',
          'members',
          'pendingMemberIds',
          'pendingMembers',
          'manualModerationAllPosts',
          'boosterVisibility',
          'showComments',
          'allowDMs',
          'allowAthleteGoLive',
          'totalFeedPendingModerate',
          'createdAt',
          'updatedAt',
          'talkjsConversationId',
          'coaches',
          'commentModerationAccess',
          'isRosterEditable',
          'moderationMode'
        ])
      );
  }

  toResponse(includePrivateInfo = false): any {
    const publicInfo = {
      _id: this._id,
      name: this.name,
      description: this.description,
      member: this.member,
      owners: this.owners,
      playerOfTheWeek: this.playerOfTheWeek,
      supportBoxText: this.supportBoxText,
      monthlySubscriptionPrice: this.monthlySubscriptionPrice,
      yearlySubscriptionPrice: this.yearlySubscriptionPrice,
      commission: this.commission,
      subscriptionInfo: this.subscriptionInfo,
      logo: FileDto.getPublicUrl(this.logoPath),
      poster: FileDto.getPublicUrl(this.posterPath),
      supportBanner: this.supportBanner,
      managerBankAccount: this.managerBankAccount,
      tiktok: this.tiktok,
      instagram: this.instagram,
      twitter: this.twitter,
      teamWeb: this.teamWeb,
      creatorId: this.creatorId,
      coachIds: this.coachIds,
      isTeamSubscribed: this.isTeamSubscribed,
      isTeamMember: this.isTeamMember,
      isStripeConnected: this.isStripeConnected,
      potwContent: this.potwContent,
      slug: this.slug,
      totalBalance: this.totalBalance,
      availableBalance: this.availableBalance,
      pendingBalance: this.pendingBalance,
      schoolName: this.schoolName,
      schoolCity: this.schoolCity,
      schoolDistrict: this.schoolDistrict,
      schoolState: this.schoolState,
      schoolStateCode: this.schoolStateCode,
      schoolCountry: this.schoolCountry,
      educationType: this.educationType,
      education: this.education,
      sport: this.sport,
      stripeAccountId: this.stripeAccountId,
      stripeInfo: this.stripeInfo,
      otherSchool: this.otherSchool,
      virtualMembers: this.virtualMembers,
      members: this.members,
      pendingMemberIds: this.pendingMemberIds,
      pendingMembers: this.pendingMembers,
      manualModerationAllPosts: this.manualModerationAllPosts,
      boosterVisibility: this.boosterVisibility,
      showComments: this.showComments,
      allowDMs: this.allowDMs,
      allowAthleteGoLive: this.allowAthleteGoLive,
      totalFeedPendingModerate: this.totalFeedPendingModerate,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt,
      commentModerationAccess: this.commentModerationAccess,
      isRosterEditable: this.isRosterEditable,
      moderationMode: this.moderationMode
    };

    const privateInfo = {}; // Add any private fields if needed
    if (!includePrivateInfo) {
      return publicInfo;
    }

    return {
      ...publicInfo,
      ...privateInfo
    };
  }
}
