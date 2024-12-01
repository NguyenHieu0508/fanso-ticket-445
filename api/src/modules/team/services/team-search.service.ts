/* eslint-disable no-param-reassign */
import {
  HttpException,
  Inject, Injectable, NotFoundException, forwardRef
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { flattenDeep } from 'lodash';
import { Model } from 'mongoose';
import { PageableData } from 'src/kernel';
import { FileService } from 'src/modules/file/services';
import { PerformerService } from 'src/modules/performer/services';
import { TeamDto } from 'src/modules/team/dtos';
import { TeamSearchRequest } from 'src/modules/team/payloads';
import { Team } from 'src/modules/team/schemas';

@Injectable()
export class TeamSearchService {
  constructor(
    @InjectModel(Team.name) private TeamModel: Model<Team>,
    private readonly fileService: FileService,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService

  ) {}

  // Fetch team by ID
  async getTeamById(teamId: string): Promise<TeamDto> {
    const team = await this.TeamModel.findById(teamId);
    if (!team) throw new NotFoundException('Team not found');
    const teamDto = new TeamDto(team);

    const [poster, logo, supportBanner] = await Promise.all([
      this.fileService.findById(teamDto?.posterId),
      this.fileService.findById(teamDto?.logoId),
      this.fileService.findById(teamDto?.supportBannerId)
    ]);

    if (poster) {
      teamDto.poster = {
        url: await poster.getUrl(),
        mimeType: poster.mimeType
      };
    }
    if (logo) {
      teamDto.logo = {
        url: await logo.getUrl(),
        mimeType: logo.mimeType
      };
    }
    if (supportBanner) {
      teamDto.supportBanner = {
        url: await supportBanner.getUrl(),
        mimeType: supportBanner.mimeType
      };
    }
    return teamDto;
  }

  public async search(
    req: TeamSearchRequest
  ): Promise<PageableData<TeamDto>> {
    try {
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
      const posterIds = flattenDeep([data.map((f) => [f.posterId])]);
      const logoIds = flattenDeep([data.map((f) => [f.logoId])]);
      const supportBannerIds = flattenDeep([data.map((f) => [f.supportBannerId])]);

      const playerOfTheWeekIds = flattenDeep([data.map((f) => [f.playerOfTheWeekId])]);

      const teams = data.map((v) => new TeamDto(v));
      const [posters, logos, supportBanners, playerOfTheWeeks] = await Promise.all([
        posterIds.length ? this.fileService.findByIds(posterIds) : [],
        logoIds.length ? this.fileService.findByIds(logoIds) : [],
        supportBannerIds.length ? this.fileService.findByIds(supportBannerIds) : [],
        playerOfTheWeekIds.length ? this.performerService.findByIds(playerOfTheWeekIds) : []
      ]);

      teams.forEach((t) => {
        const poster = posters.find((f) => f._id.toString() === t.posterId?.toString());
        if (poster) {
          t.poster = {
            url: poster.getUrl(),
            mimeType: poster.mimeType
          };
        }
        const logo = logos.find((f) => f._id.toString() === t.logoId?.toString());
        if (logo) {
          t.logo = {
            url: logo.getUrl(),
            mimeType: logo.mimeType
          };
        }
        const supportBanner = supportBanners.find((f) => f._id.toString() === t.supportBannerId?.toString());
        if (supportBanner) {
          t.supportBanner = {
            url: supportBanner.getUrl(),
            mimeType: supportBanner.mimeType
          };
        }

        const player = playerOfTheWeeks.find((p) => p._id.toString() === t.playerOfTheWeekId?.toString());
        if (player) {
          t.playerOfTheWeek = player.toPublicDetailsResponse();
        }
      });
      return {
        data: teams,
        total
      };
    } catch (e) {
      throw new HttpException(e?.raw?.message || e?.response || e || 'Retrieve Customer on Stripe error, please try again later', 400);
    }
  }
}
