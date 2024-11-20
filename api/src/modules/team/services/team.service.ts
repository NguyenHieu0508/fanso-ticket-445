import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { FileDto } from 'src/modules/file';
import { Team } from 'src/modules/team/schemas';
import { FileService } from 'src/modules/file/services';
import { REF_TYPE } from 'src/modules/file/constants';
import { EntityNotFoundException } from 'src/kernel';
import { merge } from 'lodash';
import { toObjectId } from 'src/kernel/helpers/string.helper';
import { CreateTeamPayload } from '../payloads';
import { TeamDto } from '../dtos';

@Injectable()
export class TeamService {
  constructor(
    @InjectModel(Team.name) private TeamModel: Model<Team>,
    private readonly fileService: FileService
  ) {}

  public async find(query) {
    return this.TeamModel.find(query);
  }

  public async findById(id) {
    const data = await this.TeamModel.findById(id);
    return data;
  }

  public async findByIds(ids: string[] | Types.ObjectId[]) {
    const data = await this.TeamModel.find({ _id: { $in: ids } });
    return data;
  }

  async createTeam(payload :CreateTeamPayload): Promise<TeamDto> {
    const team = new this.TeamModel(payload);
    await team.save();
    const teamDto = new TeamDto(team);
    return teamDto;
  }

  // Add athlete to roster
  async addAthleteToRoster(teamId: string, athleteId: string): Promise<Team> {
    const team = await this.TeamModel.findByIdAndUpdate(
      teamId,
      { $addToSet: { roster: athleteId } },
      { new: true }
    ).populate('roster');
    if (!team) throw new NotFoundException('Team not found');
    return team;
  }

  // Remove athlete from roster
  async removeAthleteFromRoster(teamId: string, athleteId: string): Promise<Team> {
    const team = await this.TeamModel.findByIdAndUpdate(
      teamId,
      { $pull: { roster: athleteId } },
      { new: true }
    ).populate('roster');
    if (!team) throw new NotFoundException('Team not found');
    return team;
  }

  // Remove a team
  async removeTeam(teamId: string): Promise<Team> {
    const team = await this.TeamModel.findByIdAndDelete(teamId);
    if (!team) throw new EntityNotFoundException();
    team.posterId && (await this.fileService.remove(team.posterId));
    return team;
  }

  // Update a team
  async updateTeam(teamId: string, updateTeamPayload: CreateTeamPayload): Promise<TeamDto> {
    const team = await this.findById(teamId);
    if (!team) {
      throw new EntityNotFoundException();
    }
    merge(team, updateTeamPayload);
    team.updatedAt = new Date();
    await team.save();
    const dto = new TeamDto(team);
    return dto;
  }

  public async updateLogo(teamId: string | Types.ObjectId, file: FileDto) {
    const team = await this.TeamModel.findById(teamId);
    if (!team) throw new EntityNotFoundException();
    await this.TeamModel.updateOne(
      { _id: teamId },
      {
        logoId: file._id,
        logoPath: file.path
      }
    );
    await this.fileService.addRef(file._id, {
      itemId: toObjectId(teamId),
      itemType: REF_TYPE.TEAM
    });

    if (team.logoId && `${team.logoId}` !== `${file._id}`) {
      await this.fileService.remove(team.logoId);
    }
    return file;
  }

  public async updatePoster(teamId: string | Types.ObjectId, file: FileDto) {
    const team = await this.findById(teamId);
    if (!team) throw new EntityNotFoundException();
    await this.TeamModel.updateOne(
      { _id: teamId },
      {
        posterId: file._id,
        posterPath: file.path
      }
    );
    await this.fileService.addRef(file._id, {
      itemId: toObjectId(teamId),
      itemType: REF_TYPE.TEAM
    });
    if (team.posterId && `${team.posterId}` !== `${file._id}`) {
      await this.fileService.remove(team.posterId);
    }
    return file;
  }
}
