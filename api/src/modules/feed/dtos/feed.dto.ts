import { Types } from 'mongoose';
import { pick } from 'lodash';
import { IPerformerResponse } from 'src/modules/performer/dtos';

export class FeedDto {
  _id: Types.ObjectId | string;

  type: string;

  fromSourceId: Types.ObjectId | string;

  fromSource: string;

  title: string;

  slug: string;

  text: string;

  pollDescription: string;

  fileIds: Array<string | Types.ObjectId>;

  pollIds: Array<string | Types.ObjectId>;

  pollExpiredAt: Date;

  totalLike: number;

  totalComment: number;

  createdAt: Date;

  updatedAt: Date;

  isLiked: boolean;

  isSubscribed: boolean;

  isBought: boolean;

  performer: IPerformerResponse;

  files: any;

  polls: any;

  isSale: boolean;

  price: number;

  isBookMarked: boolean;

  orientation: string;

  teaserId: Types.ObjectId;

  teaser: any;

  thumbnailId: Types.ObjectId;

  thumbnail: any;

  isPinned: boolean;

  pinnedAt: Date;

  status: string;

  isSchedule: boolean;

  scheduleAt: Date;

  streamingScheduled: Date;

  targetId: Types.ObjectId;

  isFollowed: boolean;

  constructor(data: Partial<FeedDto>) {
    Object.assign(
      this,
      pick(data, [
        '_id',
        'type',
        'fromRef',
        'refId',
        'fromSourceId',
        'fromSource',
        'title',
        'slug',
        'text',
        'pollDescription',
        'fileIds',
        'pollIds',
        'totalLike',
        'totalComment',
        'createdAt',
        'updatedAt',
        'isLiked',
        'isBookMarked',
        'performer',
        'files',
        'polls',
        'isSale',
        'price',
        'isSubscribed',
        'isBought',
        'pollExpiredAt',
        'orientation',
        'teaserId',
        'teaser',
        'thumbnailId',
        'thumbnail',
        'isPinned',
        'pinnedAt',
        'status',
        'isSchedule',
        'scheduleAt',
        'streamingScheduled',
        'targetId',
        'isFollowed'
      ])
    );
  }
}
