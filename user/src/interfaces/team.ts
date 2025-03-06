import { IPerformer } from './performer';

export interface ITeam {
  _id: string;

  name: string;

  description?: string;

  memberIds: string[];

  virtualMemberIds: string[];

  member: IPerformer[];

  owners: string[];

  playerOfTheWeekId: string;

  playerOfTheWeek?: any;

  supportBoxText?: string;

  monthlySubscriptionPrice : number;

  yearlySubscriptionPrice : number;

  subscriptionInfo?: string;

  poster: any;

  posterId? : string;

  logo: any;

  logoId? : string;

  supportBanner : any;

  supportBannerId? : string;

  instagram? : string;

  tiktok? : string;

  twitter?: string;

  teamWeb?: string;

  isTeamSubscribed : boolean;

  isTeamMember : boolean;

  isStripeConnected : boolean;

  managerBankAccountId : string;

  potwContent : string;

  slug: string;

  hidePOTW: boolean;

  createdAt: Date;

  updatedAt: Date;

}
