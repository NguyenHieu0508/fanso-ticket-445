import { Types } from 'mongoose';
import { pick } from 'lodash';
import { FileDto } from 'src/modules/file';
import { PerformerDto } from 'src/modules/performer/dtos';

export class TeamDto {
  _id: Types.ObjectId;

  name: string;

  description?: string;

  memberIds: Types.ObjectId[];

  member: PerformerDto[];

  owners: Types.ObjectId[];

  playerOfTheWeek?: Object;

  supportBoxText?: string;

  subscriptionInfo?: string;

  posterId: Types.ObjectId;

  posterPath: string;

  createdAt: Date;

  updatedAt: Date;

  constructor(data: any) {
    data
      && Object.assign(
        this,
        pick(data, [
          '_id',
          'name',
          'description',
          'memberIds',
          'member',
          'owners',
          'playerOfTheWeek',
          'supportBoxText',
          'subscriptionInfo',
          'posterId',
          'posterPath',
          'createdAt',
          'updatedAt'
        ])
      );
  }

  toResponse(includePrivateInfo = false): any {
    const publicInfo = {
      _id: this._id,
      name: this.name,
      description: this.description,
      member: this.member,
      owners: this.owners,
      playerOfTheWeek: this.playerOfTheWeek,
      supportBoxText: this.supportBoxText,
      subscriptionInfo: this.subscriptionInfo,
      poster: FileDto.getPublicUrl(this.posterPath),
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };

    const privateInfo = {}; // Add any private fields if needed
    if (!includePrivateInfo) {
      return publicInfo;
    }

    return {
      ...publicInfo,
      ...privateInfo
    };
  }
}
