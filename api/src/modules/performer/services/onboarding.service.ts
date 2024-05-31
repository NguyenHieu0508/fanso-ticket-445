import { Injectable, Inject } from '@nestjs/common';
import { Model } from 'mongoose';
import { PageableData } from 'src/kernel/common';
import { SchoolModel, TeamModel } from '../models';
import { SCHOOL_PROVIDER, TEAM_PROVIDER } from '../providers';

@Injectable()
export class OnboardingService {
  constructor(
    @Inject(SCHOOL_PROVIDER)
    private readonly schoolModel: Model<SchoolModel>,
    @Inject(TEAM_PROVIDER)
    private readonly teamModel: Model<TeamModel>
  ) { }

  public async getListTeams(): Promise<PageableData<any>> {
    const [data, total] = await Promise.all([
      this.teamModel
        .find()
        .lean(),
      this.teamModel.countDocuments()
    ]);
    return {
      data,
      total
    };
  }

  public async getListSchools(): Promise<PageableData<any>> {
    const [data, total] = await Promise.all([
      this.schoolModel
        .find()
        .lean(),
      this.schoolModel.countDocuments()
    ]);
    return {
      data,
      total
    };
  }
}
