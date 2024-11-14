export interface ITeam {

  _id: string;

  name: string;

  description?: string;

  roster: Object;

  owners: Object;

  poster: any;

  playerOfTheWeek?: Object;

  supportBoxText?: string;

  subscriptionInfo?: string;

  createdAt: Date;

  updatedAt: Date;
}
