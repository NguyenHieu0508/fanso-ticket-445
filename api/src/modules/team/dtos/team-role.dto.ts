import { ObjectId } from 'mongoose';
import { pick } from 'lodash';

export interface ITeamRoleResponse {
  teamId: ObjectId;
  userId: ObjectId;
  role: string;
  isCreator: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export class TeamRoleDto {
  teamId: ObjectId;

  userId: ObjectId;

  role: string;

  isCreator: boolean;

  createdAt: Date;

  updatedAt: Date;

  constructor(data?: Partial<TeamRoleDto>) {
    if (data) {
      Object.assign(
        this,
        pick(data, ['teamId', 'userId', 'role', 'isCreator', 'createdAt', 'updatedAt'])
      );
    }
  }

  toResponse(): ITeamRoleResponse {
    return {
      teamId: this.teamId,
      userId: this.userId,
      role: this.role,
      isCreator: this.isCreator,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };
  }
}
