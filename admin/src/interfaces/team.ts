export interface ITeam {

  _id: string;

  name: string;

  description?: string;

  memberIds: string [];

  owners: string [];

  poster: any;

  playerOfTheWeek?: string;

  supportBoxText?: string;

  subscriptionInfo?: string;

  createdAt: Date;

  updatedAt: Date;
}
