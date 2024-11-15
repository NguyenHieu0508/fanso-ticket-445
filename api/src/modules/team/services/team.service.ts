import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Team } from 'src/modules/team/schemas';

@Injectable()
export class TeamService {
  constructor(
    @InjectModel(Team.name) private TeamModel: Model<Team>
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

  // Create a new team
  async createTeam(createTeamDto): Promise<Team> {
    const team = new this.TeamModel(createTeamDto);
    return team.save();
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
    if (!team) throw new NotFoundException('Team not found');
    return team;
  }

  // Update a team
  async updateTeam(teamId: string, updateTeamDto: Partial<Team>): Promise<Team> {
    const team = await this.TeamModel.findByIdAndUpdate(teamId, updateTeamDto, { new: true });
    if (!team) throw new NotFoundException('Team not found');
    return team;
  }
}
