import { Types } from 'mongoose';
import { pick } from 'lodash';
import { UserDto } from 'src/modules/user/dtos';

export class BoosterGroupDto {
  _id: Types.ObjectId;

  sourceId: Types.ObjectId;

  boosterIds: Types.ObjectId[];

  boosters: UserDto[];

  virtualBoosterIds: Types.ObjectId[];

  virtualBoosters: UserDto[];

  pendingBoosterIds: Types.ObjectId[];

  pendingBoosters: UserDto[];

  visitedProfileUsers: UserDto[];

  createdAt: Date;

  updatedAt: Date;

  constructor(data: any) {
    data
      && Object.assign(
        this,
        pick(data, [
          '_id',
          'sourceId',
          'boosterIds',
          'boosters',
          'virtualBoosterIds',
          'virtualBoosters',
          'pendingBoosterIds',
          'pendingBoosters',
          'visitedProfileUsers',
          'createdAt',
          'updatedAt'
        ])
      );
  }

  toResponse(includePrivateInfo = false): any {
    const publicInfo = {
      _id: this._id,
      sourceId: this.sourceId,
      boosterIds: this.boosterIds,
      boosters: this.boosters,
      virtualBoosterIds: this.virtualBoosterIds,
      virtualBoosters: this.virtualBoosters,
      pendingBoosterIds: this.pendingBoosterIds,
      pendingBoosters: this.pendingBoosters,
      visitedProfileUsers: this.visitedProfileUsers,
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
