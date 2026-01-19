import { IPerformer } from '@interfaces/performer';

export interface IModeration {
  _id: string;
  objectId: string;
  sourceId: string;
  moderator: IPerformer;
  moderatorId: string;
  moderatorType: string;
  status: string;
  metadata: any;
  createdAt: Date;
  updatedAt: Date;
}
