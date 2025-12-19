export interface IComment {
  _id: string;
  objectId: string;
  content: string;
  creator: any;
  isAuth: boolean;
  objectType: string;
  isLiked: boolean;
  createdBy: string;
  createdAt: Date;
  updatedAt: Date;
  totalReply: number;
  totalLike: number;
  canDelete: boolean;
  moderation?: any;
  canModerate?: boolean;
}
export interface ICreateComment {
  objectId: string;
  content: string;
  objectType: string;
}
