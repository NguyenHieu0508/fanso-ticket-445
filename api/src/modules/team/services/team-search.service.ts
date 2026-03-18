/* eslint-disable no-param-reassign */
import {
  ForbiddenException,
  HttpException,
  Inject, Injectable, NotFoundException, forwardRef
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { flattenDeep, uniq } from 'lodash';
import { Model } from 'mongoose';
import { PageableData } from 'src/kernel';
import { isObjectId, toObjectId } from 'src/kernel/helpers/string.helper';
import { FeedService } from 'src/modules/feed/services';
import { FileService } from 'src/modules/file/services';
import { ModerationSearchRequest } from 'src/modules/moderation/payloads/moderation.payload';
import { ModerationService } from 'src/modules/moderation/services';
import { OtherSchoolModel, PerformerModel } from 'src/modules/performer/models';
import { OTHER_SCHOOL_PROVIDER, PERFORMER_MODEL_PROVIDER } from 'src/modules/performer/providers';
import { PerformerService } from 'src/modules/performer/services';
import { TeamDto } from 'src/modules/team/dtos';
import { TeamSearchRequest } from 'src/modules/team/payloads';
import { Team } from 'src/modules/team/schemas';
import { UserDto } from 'src/modules/user/dtos';
import { ObjectId } from 'mongodb';
import { PerformerDto } from 'src/modules/performer/dtos';
import { StripeService } from 'src/modules/payment/services';

@Injectable()
export class TeamSearchService {
  constructor(
    @InjectModel(Team.name) private TeamModel: Model<Team>,
    @Inject(forwardRef(() => FileService))
    private readonly fileService: FileService,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(OTHER_SCHOOL_PROVIDER)
    private readonly otherSchoolModel: Model<OtherSchoolModel>,
    @Inject(forwardRef(() => FeedService))
    private readonly feedService: FeedService,
    @Inject(forwardRef(() => ModerationService))
    private readonly moderationService: ModerationService,
    @Inject(PERFORMER_MODEL_PROVIDER)
    private readonly performerModel: Model<PerformerModel>,
    @Inject(forwardRef(() => StripeService))
    private readonly stripeService: StripeService

  ) { }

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
    const otherSchool = await this.otherSchoolModel.findOne({
      objectId: teamDto._id
    });
    if (otherSchool) {
      teamDto.otherSchool = otherSchool;
    }
    return teamDto;
  }

  public async search(
    req: TeamSearchRequest
  ): Promise<PageableData<TeamDto>> {
    try {
      const query = {} as any;
      if (req.q) query.name = { $regex: req.q, $options: 'i' };
      if (req.status) query.status = req.status;

      if (req.memberIds && req.owners) {
        query.$or = [
          { memberIds: toObjectId(req.memberIds) },
          { owners: toObjectId(req.owners) }
        ];
      } else if (req.memberIds) {
        query.memberIds = toObjectId(req.memberIds);
      } else if (req.owners) {
        query.owners = toObjectId(req.owners);
      }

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
      const ids = data.map((d) => d._id);
      const [stripeConnects, posters, logos, supportBanners, playerOfTheWeeks, otherSchools] = await Promise.all([
        ids.length ? this.stripeService.getConnectByQuery({ type: 'team_account', teamId: { $in: ids } }) : [],
        posterIds.length ? this.fileService.findByIds(posterIds) : [],
        logoIds.length ? this.fileService.findByIds(logoIds) : [],
        supportBannerIds.length ? this.fileService.findByIds(supportBannerIds) : [],
        playerOfTheWeekIds.length ? this.performerService.findByIds(playerOfTheWeekIds) : [],
        ids.length ? this.otherSchoolModel.find({ objectId: ids }) : []
      ]);

      teams.forEach((t: TeamDto) => {
        const stripeInfo = stripeConnects.find((f) => f.teamId.toString() === t._id?.toString());
        if (stripeInfo) {
          t.stripeInfo = stripeInfo;
        }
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
        const otherSchool = otherSchools.find((o) => o.objectId.toString() === t._id.toString());
        if (otherSchool) {
          t.otherSchool = otherSchool;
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

  public async getModerationTeamFeeds(slug: string, req: ModerationSearchRequest, user: UserDto, jwToken: string) {
    const query = !isObjectId(slug) ? {
      slug: slug.trim()
    } : { _id: slug };
    const team = await this.TeamModel.findOne(query).lean();
    if (!team) throw new NotFoundException('Team not found');

    // Only owners can moderate content
    const ownerIds = team.owners.map((t) => t.toString());
    if (!ownerIds.includes(user._id.toString())) throw new ForbiddenException();
    const fromSourceIds = uniq([...team.memberIds, ...team.owners]).map((t) => t);
    const resp = await this.moderationService.search(req);
    const moderationObjectIds = resp.data.map((m) => m.objectId) || [];

    const defaultQuery = {
      fromSourceId: { $in: fromSourceIds }
    } as any;

    if (req.status === 'pending') {
      defaultQuery._id = { $in: moderationObjectIds };
    }

    const teamFeeds = await this.feedService.search(req, user, jwToken, defaultQuery);
    return {
      ...teamFeeds, team
    };
  }

  public async getPendingInvitations(
    teamId: string | ObjectId,
    req: TeamSearchRequest
  ): Promise<PageableData<PerformerDto>> {
    const team = await this.TeamModel.findById(teamId);
    if (!team) throw new NotFoundException();

    const pendingInvitationIds = uniq([...team.pendingMemberIds, ...team.virtualMemberIds]);
    const query = {
      _id: { $in: pendingInvitationIds }
    } as any;
    if (req.q) query.name = { $regex: req.q, $options: 'i' };
    if (req.status) query.status = req.status;
    let sort = {} as any;
    if (req.sort && req.sortBy) {
      sort = {
        [req.sortBy]: req.sort
      };
    }
    const [data, total] = await Promise.all([
      this.performerModel
        .find(query)
        .lean()
        .sort(sort)
        .limit(req.limit)
        .skip(req.offset),
      this.performerModel.countDocuments(query)
    ]);
    const performerPendingInvitations = data.map((d) => new PerformerDto(d).toResponse(true, true));
    return {
      data: performerPendingInvitations,
      total
    };
  }
}
