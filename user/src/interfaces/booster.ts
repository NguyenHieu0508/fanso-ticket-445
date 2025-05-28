import { IUser } from '@interfaces/user';

export interface IBooster {
  _id: string;
  sourceId: string;
  boosterIds: string[];
  boosters: IUser[];
  virtualBoosterIds: string[];
  virtualBoosters: IUser[];
  pendingBoosterIds: string[];
  pendingBoosters: IUser[];
  createdAt: Date;
  updatedAt: Date;
}
