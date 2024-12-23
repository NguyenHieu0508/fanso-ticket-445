export interface ITeam {

  _id: string;

  name: string;

  description?: string;

  memberIds: string [];

  virtualMemberIds: string [];

  owners: string [];

  poster: any;

  logo: any;

  supportBanner: any;

  playerOfTheWeek?: any;

  playerOfTheWeekId: string;

  managerBankAccount : any;

  managerBankAccountId : string;

  supportBoxText?: string;

  subscriptionInfo?: string;

  instagram : string;

  tiktok : string;

  hidePOTW: boolean;

  createdAt: Date;

  updatedAt: Date;
}
