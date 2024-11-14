import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { PageableData } from 'src/kernel';
import { TeamDto } from 'src/modules/team/dtos';
import { TeamSearchRequest } from 'src/modules/team/payloads';
import { Team } from 'src/modules/team/schemas';

@Injectable()
export class TeamSearchService {
  constructor(
    @InjectModel(Team.name) private TeamModel: Model<Team>
  ) {}

  // Fetch team by ID
  async getTeamById(teamId: string): Promise<Team> {
    const team = await this.TeamModel.findById(teamId).populate('roster owners playerOfTheWeek');
    if (!team) throw new NotFoundException('Team not found');
    return team;
  }

  public async search(
    req: TeamSearchRequest
  ): Promise<PageableData<TeamDto>> {
    const query = {} as any;
    if (req.q) query.title = { $regex: req.q };
    if (req.status) query.status = req.status;
    let sort = {} as any;
    if (req.sort && req.sortBy) {
      sort = {
        [req.sortBy]: req.sort
      };
    }
    const [data, total] = await Promise.all([
      this.TeamModel
        .find(query)
        .lean()
        .sort(sort)
        .limit(req.limit)
        .skip(req.offset),
      this.TeamModel.countDocuments(query)
    ]);

    const teams = data.map((v) => new TeamDto(v));
    // const [files] = await Promise.all([
    //   fileIds.length ? this.fileService.findByIds(fileIds) : []
    // ]);
    // teams.forEach((v) => {
    //   // TODO - should get picture (thumbnail if have?)
    //   const file = files.find((f) => f._id.toString() === v.fileId.toString());
    //   if (file) {
    //     // eslint-disable-next-line no-param-reassign
    //     v.photo = {
    //       thumbnails: file.getThumbnails(),
    //       url: file.getUrl(),
    //       width: file.width,
    //       height: file.height,
    //       mimeType: file.mimeType
    //     };
    //   }
    // });

    return {
      data: teams,
      total
    };
  }
}
