import { Document, Types } from 'mongoose';

export class FeedModel extends Document {
  _id: Types.ObjectId;

  type: string;

  fromSourceId: Types.ObjectId | string;

  fromSource: string;

  title: string;

  slug: string;

  text: string;

  pollDescription: string;

  fileIds: Array<string | Types.ObjectId>;

  pollIds: Array<string | Types.ObjectId>;

  totalLike: number;

  totalComment: number;

  isSale: boolean;

  price: number;

  orientation: string;

  teaserId: Types.ObjectId;

  thumbnailId: Types.ObjectId;

  isPinned: boolean;

  status: string;

  isSchedule: boolean;

  scheduleAt: Date;

  streamingScheduled: Date;

  pinnedAt: Date;

  targetId: Types.ObjectId;

  createdAt: Date;

  updatedAt: Date;
}
