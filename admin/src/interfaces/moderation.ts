export interface IModeration {
  _id: string;
  objectId: string;
  sourceId: string;
  moderatorId: string;
  moderatorType: string;
  status: string;
  metadata: any;
  createdAt: Date;
  updatedAt: Date;
}
