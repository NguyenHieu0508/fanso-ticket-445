export interface ITeam {

  _id: string;

  name: string;

  description?: string;

  memberIds: string[];

  virtualMemberIds: string[];

  owners: string[];

  poster: any;

  logo: any;

  supportBanner: any;

  playerOfTheWeek?: any;

  playerOfTheWeekId: string;

  managerBankAccount: any;

  creatorId: string;

  supportBoxText?: string;

  subscriptionInfo?: string;

  instagram: string;

  tiktok: string;

  hidePOTW: boolean;

  isRosterEditable?: boolean;

  commission?: number;

  moderationMode: string;

  createdAt: Date;

  updatedAt: Date;
}
