import { Types } from 'mongoose';
import { pick } from 'lodash';
import { PerformerDto } from 'src/modules/performer/dtos';
import { FileDto } from 'src/modules/file';
import moment = require('moment');

export class FeedDto {
  _id: Types.ObjectId;

  type: string;

  fromSourceId: Types.ObjectId;

  fromSource: string;

  title: string;

  slug: string;

  text: string;

  pollDescription: string;

  fileIds: Array<Types.ObjectId>;

  pollIds: Array<Types.ObjectId>;

  pollExpiredAt: Date;

  totalLike: number;

  totalComment: number;

  createdAt: Date;

  updatedAt: Date;

  isLiked: boolean;

  isSubscribed: boolean;

  isSuperSubscribed: boolean;

  isBought: boolean;

  performer: PerformerDto;

  files: any;

  polls: any;

  isSale: boolean;

  price: number;

  isBookMarked: boolean;

  teaserId: Types.ObjectId;

  teaser: any;

  thumbnailId: Types.ObjectId;

  thumbnail: any;

  teamIds: Array<Types.ObjectId>;

  pinnedOn: Array<{ teamId: Types.ObjectId; pinnedAt: Date; }>;

  isPinned: boolean;

  pinnedAt: Date;

  status: string;

  isSchedule: boolean;

  scheduleAt: Date;

  streamingScheduled: Date;

  isFollowed: boolean;

  isTeamSubscribed: boolean;

  isTeamMemberOwner: boolean;

  isFirst: boolean;

  moderation: any;

  talkjsConversationId: string;

  constructor(data: Partial<FeedDto>) {
    Object.assign(
      this,
      pick(data, [
        '_id',
        'type',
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
        'isSuperSubscribed',
        'isTeamSubscribed',
        'isTeamMemberOwner',
        'isBought',
        'pollExpiredAt',
        'teaserId',
        'teaser',
        'thumbnailId',
        'thumbnail',
        'pinnedOn',
        'isPinned',
        'pinnedAt',
        'status',
        'isSchedule',
        'scheduleAt',
        'streamingScheduled',
        'isFollowed',
        'isFirst',
        'moderation',
        'talkjsConversationId',
        'teamIds'
      ])
    );
  }

  setFiles(files: FileDto[], options?: Record<string, any>) {
    if (!files?.length) return;

    const { token = '' } = options || {};

    this.files = files.map((file) => {
      let fileUrl = null;
      let canView = (this.isSale && this.isBought) || (!this.isSale && this.isSubscribed) || (!this.isSale && this.isSuperSubscribed) || (this.isTeamSubscribed) || (this.isSale && !this.price) || this.isTeamMemberOwner;
      if (this.isSchedule && moment(this.scheduleAt).isBefore(new Date())) {
        canView = false;
      }
      if (canView) {
        fileUrl = FileDto.getPublicUrl(file.path);
      }
      if (canView && token) {
        const urlParser = new URL(fileUrl);
        urlParser.searchParams.append('feedId', this._id.toString());
        urlParser.searchParams.append('token', token);
        fileUrl = urlParser.href;
      }
      return {
        ...file.toResponse(),
        thumbnails: (file.thumbnails || []).map((thumb) => FileDto.getPublicUrl(thumb.path)),
        url: fileUrl
      };
    });
  }
}
