import { ITeam } from '@interfaces/team';

export interface IUser {
  _id: string;
  avatar: string;
  firstName: string;
  lastName: string;
  name: string;
  email: string;
  username: string;
  roles: string[];
  isPerformer: boolean;
  isOnline: number;
  verifiedEmail: boolean;
  verifiedAccount: boolean;
  verifiedStripe: boolean;
  twitterConnected: boolean;
  googleConnected: boolean;
  cover: string;
  dateOfBirth: Date;
  balance: number;
  stats: any;
  stripeInfo: any;
  bankingInformation: any;
  education: string;
  schoolName: string;
  otherSchool: any;
  otherSchoolName: string;
  teams: ITeam[];
  boosterGroups: any[];
  isPublicSupporter: boolean;
}
