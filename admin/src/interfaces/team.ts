export interface ITeam {

  _id: string;

  name: string;

  description?: string;

  memberIds: string [];

  owners: string [];

  poster: any;

  logo: any;

  supportBanner: any;

  playerOfTheWeek?: any;

  playerOfTheWeekId: string;

  supportBoxText?: string;

  subscriptionInfo?: string;

  createdAt: Date;

  updatedAt: Date;
}
