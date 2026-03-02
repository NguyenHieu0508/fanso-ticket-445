import { IPerformer } from './performer';

export interface ITeam {
  _id: string;

  name: string;

  description?: string;

  memberIds: string[];

  virtualMemberIds: string[];

  pendingMemberIds: string[];

  boosterVisibility?: string;

  coachIds: string[];

  members: IPerformer[];

  owners: string[];

  playerOfTheWeekId: string;

  playerOfTheWeek?: any;

  supportBoxText?: string;

  monthlySubscriptionPrice: number;

  yearlySubscriptionPrice: number;

  subscriptionInfo?: string;

  poster: any;

  posterId?: string;

  logo: any;

  logoId?: string;

  supportBanner: any;

  supportBannerId?: string;

  instagram?: string;

  tiktok?: string;

  twitter?: string;

  teamWeb?: string;

  isTeamSubscribed: boolean;

  isTeamMember: boolean;

  isStripeConnected: boolean;

  stripeStatus?: 'none' | 'pending_setup' | 'active' | 'restricted' | 'rejected';
  lastStripeRequirements?: {
    currently_due?: string[];
    past_due?: string[];
    disabled_reason?: string;
    updatedAt?: Date;
  };

  creatorId: string;

  potwContent: string;

  slug: string;

  hidePOTW: boolean;

  educationType: string;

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

  schoolName: string;

  schoolCity: string;

  schoolState: string;

  schoolStateCode: string;

  schoolCountry: string;

  schoolDistrict: string;

  sport: any;

  stripeInfo: any;

  coachId: string;

  manualModerationAllPosts: boolean;

  totalFeedPendingModerate: number;

  showComments: boolean;

  allowDMs: boolean;

  allowAthleteGoLive: boolean;

  isRosterEditable?: boolean;

  commentModerationAccess?: string;

  createdAt: Date;

  updatedAt: Date;

  coaches: IPerformer[];

  otherSchool: any;

  moderationMode?: string;
}
