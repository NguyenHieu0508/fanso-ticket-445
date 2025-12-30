/* eslint-disable no-param-reassign */
import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { toObjectId } from 'src/kernel/helpers/string.helper';
import { TeamSchedulePayload } from 'src/modules/team/payloads';
import { TeamSchedule } from 'src/modules/team/schemas';
import { TeamService } from 'src/modules/team/services/team.service';
import { UserDto } from 'src/modules/user/dtos';

@Injectable()
export class TeamScheduleService {
  constructor(
    @InjectModel(TeamSchedule.name) private TeamScheduleModel: Model<TeamSchedule>,
    private readonly teamService: TeamService
  ) { }

  public async findByTeamId(teamId: string) {
    return this.TeamScheduleModel
      .find({ sourceId: toObjectId(teamId) })
      .sort({ createdAt: 1 })
      .lean();
  }

  public async update(teamId: string, payload: TeamSchedulePayload[], user: UserDto) {
    const team = await this.teamService.findById(teamId);
    if (!team) throw new NotFoundException();
    if (!team.owners.map((_id) => _id.toString()).includes(user._id.toString())) {
      throw new ForbiddenException();
    }
    await payload.reduce(async (cb, schedule: any) => {
      await cb;
      if (!schedule._id) {
        const data = {
          ...schedule,
          sourceId: toObjectId(teamId),
          createdAt: new Date(),
          updatedAt: new Date()
        };
        await this.TeamScheduleModel.create(data);
      } else {
        // Delete if all fields are empty
        if (
          !schedule.schoolName
          && !schedule.location
          && !schedule.matchAt
          && !schedule.time
          && !schedule.score
        ) {
          await this.TeamScheduleModel.deleteOne({ _id: toObjectId(schedule._id) });
        }
        const teamSchedule = await this.TeamScheduleModel.findById(schedule._id);
        const data = {
          ...schedule,
          _id: toObjectId(schedule._id),
          sourceId: toObjectId(schedule.sourceId),
          matchAt: schedule.matchAt ? new Date(schedule.matchAt) : null,
          createdAt: new Date(schedule.createdAt),
          updatedAt: new Date(schedule.updatedAt)
        };
        // Check if data differs from teamSchedule
        const isDifferent = JSON.stringify(teamSchedule) !== JSON.stringify(data);
        delete data.createdAt;
        if (isDifferent) {
          await this.TeamScheduleModel.updateOne(
            { _id: toObjectId(schedule._id) },
            { $set: { ...data, updatedAt: new Date() } }
          );
        }
      }
      return Promise.resolve();
    }, Promise.resolve());

    const newSchedules = await this.findByTeamId(teamId);
    return newSchedules;
  }
}
