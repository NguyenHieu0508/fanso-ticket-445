import { Types } from 'mongoose';
import { pick } from 'lodash';
import { SuggestedTopicModel } from '../models';

export class SuggestedTopicDto {
  _id: Types.ObjectId;

  prompt: string;

  sportsIds: Types.ObjectId[];

  sports?: any[];

  level: string;

  role: string;

  maxFrequency: string;

  active: boolean;

  createdAt: Date;

  updatedAt: Date;

  constructor(data: Partial<SuggestedTopicModel>) {
    Object.assign(
      this,
      pick(data, [
        '_id',
        'prompt',
        'sportsIds',
        'sports',
        'level',
        'role',
        'maxFrequency',
        'active',
        'createdAt',
        'updatedAt'
      ])
    );
  }
}
