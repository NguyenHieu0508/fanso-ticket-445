/* eslint-disable no-param-reassign */
/* eslint-disable consistent-return */
import {
  BadRequestException,
  HttpException,
  Inject, Injectable, NotFoundException, forwardRef
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { FileDto } from 'src/modules/file';
import { Team, TeamRole } from 'src/modules/team/schemas';
import { FileService } from 'src/modules/file/services';
import { REF_TYPE } from 'src/modules/file/constants';
import { EntityNotFoundException, ForbiddenException, QueueEventService } from 'src/kernel';
import { merge, uniq } from 'lodash';
import {
  deepTrim, isObjectId, normalizeUSPhoneNumber, toObjectId
} from 'src/kernel/helpers/string.helper';
import { StripeService } from 'src/modules/payment/services';
import { PerformerService } from 'src/modules/performer/services';
import { SubscriptionService } from 'src/modules/subscription/services/subscription.service';
import { UserDto } from 'src/modules/user/dtos';
import * as moment from 'moment';
import { AddRostersPayload, StaffsPayload } from 'src/modules/performer/payloads';
import { UserService } from 'src/modules/user/services';
import { ObjectId } from 'mongodb';
import {
  OtherSchoolModel, PerformerModel, ReferralModel, SchoolModel
} from 'src/modules/performer/models';
import {
  OTHER_SCHOOL_PROVIDER, PERFORMER_MODEL_PROVIDER, REFERRAL_PROVIDER, SCHOOL_PROVIDER
} from 'src/modules/performer/providers';
import { MessageService } from 'src/modules/message/services';
import { STATUS } from 'src/kernel/constants';
import { PerformerDto } from 'src/modules/performer/dtos';
import { ActionTrackingService } from 'src/modules/action-tracking/services';
import { TeamInvitationService } from 'src/modules/team-invitation/services';
import { FeedService } from 'src/modules/feed/services';
import { EmailSent, SendgridLog } from 'src/modules/mailer/schemas';
import { ModerationService } from 'src/modules/moderation/services';
import { addSpacesCamelCase } from 'src/modules/team/lib/string';
import {
  AdminHandleJoinTeamPayload,
  CreateTeamPayload, MemberTeamPayload, ResponseJoinTeamPayload, UpdateTeamPayload
} from '../payloads';
import { TeamDto } from '../dtos';
import {
  INVITE_JOIN_TEAM_CHANNEL, INVITE_JOIN_TEAM_TO_PARENT_CHANNEL, TEAM_ACTION, TEAM_EVENT, TEAM_REFERRAL_CHANNEL
} from '../constants';

@Injectable()
export class TeamService {
  constructor(
    @Inject(PERFORMER_MODEL_PROVIDER)
    private readonly performerModel: Model<PerformerModel>,
    @InjectModel(Team.name) private TeamModel: Model<Team>,
    @InjectModel(TeamRole.name) private TeamRoleModel: Model<TeamRole>,
    @Inject(forwardRef(() => FileService))
    private readonly fileService: FileService,
    @Inject(forwardRef(() => StripeService))
    private readonly stripeService: StripeService,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @Inject(forwardRef(() => SubscriptionService))
    private readonly subscriptionService: SubscriptionService,
    @Inject(forwardRef(() => MessageService))
    private readonly messageService: MessageService,
    @Inject(REFERRAL_PROVIDER)
    private readonly referralModel: Model<ReferralModel>,
    private readonly queueEventService: QueueEventService,
    @Inject(OTHER_SCHOOL_PROVIDER)
    private readonly otherSchoolModel: Model<OtherSchoolModel>,
    private readonly actionTrackingService: ActionTrackingService,
    private readonly teamInvitationService: TeamInvitationService,
    @Inject(forwardRef(() => FeedService))
    private readonly feedService: FeedService,
    @InjectModel(EmailSent.name) private emailSentModel: Model<EmailSent>,
    @InjectModel(SendgridLog.name) private sendgridLogModel: Model<SendgridLog>,
    @Inject(forwardRef(() => ModerationService))
    private readonly moderationService: ModerationService,
    @Inject(SCHOOL_PROVIDER)
    private readonly schoolModel: Model<SchoolModel>
  ) { }

  public async find(query) {
    return this.TeamModel.find(query).lean();
  }

  public async findOne(query) {
    return this.TeamModel.findOne(query).lean();
  }

  public async findById(id) {
    const data = await this.TeamModel.findById(id);
    return data;
  }

  public async findByIds(ids: string[] | Types.ObjectId[]) {
    const data = await this.TeamModel.find({ _id: { $in: ids } });
    return data;
  }

  async findPerformersRole(teamId: string | Types.ObjectId, performerIds: string[] | Types.ObjectId[]) {
    const performerRoles = await this.TeamRoleModel.find(
      {
        teamId,
        userId: { $in: performerIds }
      }
    );
    return performerRoles;
  }

  public async updateOne(query: any, params: any, options = {}) {
    return this.TeamModel.updateOne(query, params, options);
  }

  public async updateMany(query: any, params: any, options = {}) {
    return this.TeamModel.updateMany(query, params, options);
  }

  public async findByAthleteId(athleteId: string | Types.ObjectId) {
    const data = await this.TeamModel.find({
      $or: [
        { memberIds: athleteId },
        { owners: athleteId }
      ]
    });
    const teams = data.map((item) => new TeamDto(item));
    const teamIds = teams.map((team) => team._id);
    const teamCoachRoles = await this.TeamRoleModel.find({
      teamId: { $in: teamIds },
      role: 'coach'
    });
    teams.forEach((team) => {
      const coachesOfTeam = teamCoachRoles.filter((role) => role.teamId.toString() === team._id.toString());
      if (coachesOfTeam) {
        team.coachIds = coachesOfTeam.map((coach) => coach.userId);
      }
    });
    return teams;
  }

  async findBySlug(slug: string, user: UserDto): Promise<TeamDto> {
    try {
      const query = !isObjectId(slug) ? {
        slug: slug.trim()
      } : { _id: slug };
      const team = await this.TeamModel.findOne(query).lean();
      if (!team) throw new NotFoundException('Team not found');
      const teamDto = new TeamDto(team);
      const fromSourceIds = uniq([...team.memberIds, ...team.owners]).map((_id) => _id);
      const [poster, logo, supportBanner, subscription, playerOfTheWeek, stripeInfo, otherSchool, members, pendingMembers, virtualMembers, coaches, totalFeedPendingModerate] = await Promise.all([
        this.fileService.findById(teamDto?.posterId),
        this.fileService.findById(teamDto?.logoId),
        this.fileService.findById(teamDto?.supportBannerId),
        user ? this.subscriptionService.findOneSubscription({
          userId: user?._id,
          teamId: team._id
        }) : null,
        this.performerService.findById(teamDto.playerOfTheWeekId),
        this.stripeService.getAccountPublicInfo(null, 'team_account', team._id),
        this.otherSchoolModel.findOne({ objectId: teamDto._id }),
        this.performerService.findByIds(team.memberIds),
        this.performerService.findByIds(team.pendingMemberIds),
        this.performerService.findByIds(team.virtualMemberIds),
        this.findCoachRoleByTeamId(team._id),
        this.moderationService.countDocuments({ sourceId: fromSourceIds, status: 'pending' })
      ]);

      if (playerOfTheWeek) {
        teamDto.playerOfTheWeek = playerOfTheWeek.toPublicDetailsResponse();
      }

      if (subscription) {
        teamDto.isTeamSubscribed = (subscription && moment().isBefore(subscription.expiredAt)) || false;
      }

      if (user) {
        teamDto.isTeamMember = !!teamDto.memberIds.concat(teamDto.owners).includes(user?._id?.toString());
      }

      if (poster) {
        teamDto.poster = {
          url: poster.getUrl(),
          mimeType: poster.mimeType
        };
      }
      if (logo) {
        teamDto.logo = {
          url: logo.getUrl(),
          mimeType: logo.mimeType
        };
      }
      if (supportBanner) {
        teamDto.supportBanner = {
          url: await supportBanner.getUrl(),
          mimeType: supportBanner.mimeType
        };
      }
      if (stripeInfo) {
        teamDto.stripeInfo = stripeInfo;
      }

      if (otherSchool) {
        teamDto.otherSchool = otherSchool;
      }

      if (coaches) {
        teamDto.coachIds = coaches.map((coach) => coach.userId);
      }
      teamDto.totalFeedPendingModerate = totalFeedPendingModerate;
      const [memberData, pendingMemberData, virtualMemberData] = await Promise.all([
        this.populateSendGridLogPerformers(members, team._id),
        this.populateSendGridLogPerformers(pendingMembers, team._id),
        this.populateSendGridLogPerformers(virtualMembers, team._id)
      ]);
      teamDto.members = memberData;
      teamDto.pendingMembers = pendingMemberData;
      teamDto.virtualMembers = virtualMemberData;
      return teamDto;
    } catch (e) {
      throw new HttpException(e?.raw?.message || e?.response || e || 'Something went wrong, please recheck again!', 400);
    }
  }

  public async populateSendGridLogPerformers(performers: PerformerDto[], teamId: string | Types.ObjectId) {
    const emails = performers.map((p) => p.email);
    const addRosterEmailsSent = await this.emailSentModel
      .find({ recipientEmail: { $in: emails }, type: 'add-roster', teamId })
      .sort({ createdAt: -1 })
      .lean();
    const data = performers.reduce(async (cb, p) => {
      const results = await cb;
      const performer = new PerformerDto(p).toResponse(true);
      const addRosterEmailSent = addRosterEmailsSent.find((e) => e.recipientEmail === performer.email);
      if (addRosterEmailSent) {
        const sendgridLog = addRosterEmailSent?.queuedId ? await this.sendgridLogModel
          .findOne({ queuedId: addRosterEmailSent.queuedId })
          .lean() : null;
        performer.sendgridLog = sendgridLog;
      }
      results.push(performer);
      return results;
    }, [] as any);
    return data;
  }

  async createTeam(payload: CreateTeamPayload): Promise<TeamDto> {
    const data = deepTrim(payload);
    const {
      creatorId, memberIds, virtualMemberIds, slug, owners
    } = data;
    const manager = await this.performerService.findById(creatorId);
    if (!manager) throw new BadRequestException('Not found manager');
    const slugCheck = await this.TeamModel.countDocuments({
      slug
    });
    if (slugCheck) {
      throw new HttpException('Slug has existed', 400);
    }
    const team = new this.TeamModel(data);
    await team.save();
    if (data.educationType === 'Other') {
      await this.otherSchoolModel.create({
        objectId: team._id,
        objectType: 'team',
        displayName: data.otherSchoolName,
        status: STATUS.APPROVED
      });
      if (creatorId) {
        const performerOtherSchool = await this.otherSchoolModel.findOne({ objectId: new ObjectId(creatorId) });
        if (!performerOtherSchool) {
          await this.otherSchoolModel.create({
            objectId: new ObjectId(creatorId),
            objectType: 'performer',
            displayName: data.otherSchoolName,
            status: STATUS.APPROVED
          });
        }
      }
    }
    const allIds = Array.from(new Set([
      creatorId.toString(),
      ...(memberIds || []).map((id) => id.toString()),
      ...(virtualMemberIds || []).map((id) => id.toString()),
      ...(owners || []).map((id) => id.toString())
    ]));

    await Promise.all([
      this.performerService.updateMany(
        { _id: { $in: Array.from(new Set((memberIds ?? []).concat(virtualMemberIds, owners))) } },
        { $addToSet: { teamIds: team._id } }
      ),
      this.performerService.updateOne(
        { _id: creatorId },
        { $addToSet: { teamManageIds: team._id } }
      ),
      ...allIds.map((id) => this.syncFeedOnJoin(id, team._id))
    ]);
    const teamDto = new TeamDto(team);
    return teamDto;
  }

  async userCreateTeam(payload: CreateTeamPayload): Promise<TeamDto> {
    const {
      creatorId, slug, creatorRole, educationType
    } = payload;
    const manager = await this.performerService.findById(creatorId);
    if (!manager) throw new BadRequestException('Not found manager');
    const slugCheck = await this.TeamModel.countDocuments({
      slug
    });
    if (slugCheck) {
      throw new HttpException('Slug has existed', 400);
    }
    // get data from team invitation
    let logoId = null;
    let posterId = null;
    if (payload.invitationCode) {
      const teamInvitation = await this.teamInvitationService.findOne({ code: payload.invitationCode });
      if (teamInvitation) {
        teamInvitation.userId = new ObjectId(creatorId);
        teamInvitation.status = 'done';
        await teamInvitation.save();
        if (teamInvitation.logoId) {
          logoId = teamInvitation.logoId;
        }
        if (teamInvitation.posterId) {
          posterId = teamInvitation.posterId;
        }
      }
    }
    const data = deepTrim({
      ...payload, owners: [creatorId.toString()], logoId, posterId
    });
    const team = new this.TeamModel(data);
    if (educationType === 'High School') {
      team.yearlySubscriptionPrice = 10;
      team.monthlySubscriptionPrice = 10;
    }

    await team.save();
    if (educationType === 'Other') {
      await this.otherSchoolModel.create({
        objectId: team._id,
        objectType: 'team',
        displayName: data.otherSchoolName
      });
      if (creatorId) {
        const performerOtherSchool = await this.otherSchoolModel.findOne({ objectId: new ObjectId(creatorId) });
        if (!performerOtherSchool) {
          await this.otherSchoolModel.create({
            objectId: new ObjectId(creatorId),
            objectType: 'performer',
            displayName: data.otherSchoolName
          });
        }
      }
    }
    // add ref after creating team from team invitation
    if (team.logoId) {
      await this.fileService.addRef(team.logoId, {
        itemId: team._id,
        itemType: REF_TYPE.TEAM
      });
    }
    if (team.posterId) {
      await this.fileService.addRef(team.posterId, {
        itemId: team._id,
        itemType: REF_TYPE.TEAM
      });
    }
    const teamRole = new this.TeamRoleModel({
      teamId: team._id,
      userId: new ObjectId(creatorId),
      role: creatorRole,
      isCreator: true
    });
    await teamRole.save();
    const allIds = Array.from(new Set([
      creatorId.toString(),
      ...(payload.memberIds || []).map((id) => id.toString()),
      ...(payload.virtualMemberIds || []).map((id) => id.toString()),
      ...(payload.owners || []).map((id) => id.toString())
    ]));

    await Promise.all([
      this.performerService.updateOne(
        { _id: creatorId },
        { $addToSet: { teamManageIds: team._id, schoolRoles: creatorRole } }
      ),
      ...allIds.map((id) => this.syncFeedOnJoin(id, team._id))
    ]);
    const teamDto = new TeamDto(team);
    return teamDto;
  }

  async removeTeam(teamId: string): Promise<Team> {
    const team = await this.TeamModel.findByIdAndDelete(teamId);
    if (!team) throw new EntityNotFoundException();
    team.posterId && (await this.fileService.remove(team.posterId));
    team.logoId && (await this.fileService.remove(team.logoId));
    team.supportBannerId && (await this.fileService.remove(team.supportBannerId));
    const otherSchool = await this.otherSchoolModel.findOne({ objectId: teamId });
    if (otherSchool) await this.otherSchoolModel.deleteOne({ _id: otherSchool._id });

    await Promise.all([
      this.performerService.updateMany(
        { _id: { $in: Array.from(new Set(team.memberIds?.concat(team.virtualMemberIds))) } },
        { $pull: { teamIds: team._id } }
      ),
      this.performerService.updateMany(
        { _id: { $in: team.owners } },
        { $pull: { teamManageIds: team._id } }
      ),
      this.feedService.deleteFeedSourceByQuery({ sourceId: team._id, sourceType: 'team' })
    ]);
    return team;
  }

  async updateTeam(teamId: string, updateTeamPayload: CreateTeamPayload): Promise<TeamDto> {
    const {
      slug
    } = updateTeamPayload;

    const team = await this.findById(teamId);
    if (!team) {
      throw new EntityNotFoundException();
    }
    const slugCheck = await this.TeamModel.countDocuments({
      slug
    });
    if (slug !== team.slug && slugCheck) {
      throw new HttpException('Slug has existed', 400);
    }
    const oldMemberIds = Array.from(new Set(team.memberIds?.concat(team.virtualMemberIds)));
    const oldManagerIds = [...team.owners];

    merge(team, updateTeamPayload);
    if (updateTeamPayload.owners) {
      team.owners = updateTeamPayload.owners;
    }
    if (updateTeamPayload.memberIds) {
      team.memberIds = updateTeamPayload.memberIds;
    }

    if (updateTeamPayload.virtualMemberIds) {
      team.virtualMemberIds = updateTeamPayload.virtualMemberIds;
    }
    team.updatedAt = new Date();
    await team.save();
    const newMemberIds = Array.from(new Set((team.memberIds ?? []).concat(team.virtualMemberIds))).map((id) => id.toString());
    const newManagerIds = team.owners.map((id) => id.toString());

    await this.performerService.updateMany(
      { _id: { $in: Array.from(new Set((team.memberIds ?? []).concat(team.virtualMemberIds))) } },
      { $addToSet: { teamIds: team._id } }
    );
    await this.performerService.updateMany(
      { _id: { $in: team.owners } },
      { $addToSet: { teamManageIds: team._id } }
    );
    if (oldMemberIds.filter((memberId) => !newMemberIds.includes(memberId.toString()))) {
      await this.performerService.updateMany(
        { _id: { $in: oldMemberIds.filter((memberId) => !newMemberIds.includes(memberId.toString())) } },
        { $pull: { teamIds: team._id } }
      );
    }
    if (oldManagerIds.filter((memberId) => !newManagerIds.includes(memberId.toString()))) {
      await this.performerService.updateMany(
        { _id: { $in: oldManagerIds.filter((memberId) => !newManagerIds.includes(memberId.toString())) } },
        { $pull: { teamManageIds: team._id } }
      );
    }
    const oldAllIds = Array.from(new Set([
      ...oldMemberIds.map((id) => id.toString()),
      ...oldManagerIds.map((id) => id.toString())
    ]));
    const newAllIds = Array.from(new Set([
      ...newMemberIds,
      ...newManagerIds
    ]));
    const joinedIds = newAllIds.filter((id) => !oldAllIds.includes(id));
    const leftIds = oldAllIds.filter((id) => !newAllIds.includes(id));
    await Promise.all([
      ...joinedIds.map((id) => this.syncFeedOnJoin(id, team._id)),
      ...leftIds.map((id) => this.syncFeedOnLeave(id, team._id))
    ]);

    const dto = new TeamDto(team.toObject());
    return dto;
  }

  async seftUpdateTeam(teamId: string, updateTeamPayload: UpdateTeamPayload): Promise<TeamDto> {
    const team = await this.findById(teamId);
    if (!team) {
      throw new EntityNotFoundException();
    }
    merge(team, updateTeamPayload);
    if (updateTeamPayload.owners) {
      team.owners = updateTeamPayload.owners;
    }
    if (updateTeamPayload.memberIds) {
      team.memberIds = updateTeamPayload.memberIds;
    }
    if (updateTeamPayload.virtualMemberIds) {
      team.virtualMemberIds = updateTeamPayload.virtualMemberIds;
    }
    team.updatedAt = new Date();
    await team.save();
    const dto = new TeamDto(team.toObject());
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

  public async updateBanner(teamId: string | Types.ObjectId, file: FileDto) {
    const team = await this.findById(teamId);
    if (!team) throw new EntityNotFoundException();
    await this.TeamModel.updateOne(
      { _id: teamId },
      {
        supportBannerId: file._id,
        supportBannerPath: file.path
      }
    );
    await this.fileService.addRef(file._id, {
      itemId: toObjectId(teamId),
      itemType: REF_TYPE.TEAM
    });
    if (team.supportBannerId && `${team.supportBannerId}` !== `${file._id}`) {
      await this.fileService.remove(team.supportBannerId);
    }
    return file;
  }

  async getTeamBalances(teamId: string, user: UserDto) {
    const team = await this.findById(teamId);
    if (!team) throw new BadRequestException('Team not found');
    const checkTeamMembers = await this.checkTeamMembers(user?._id, teamId);
    const checkTeamOwners = team.owners.includes(user?._id);
    if (!checkTeamMembers && !checkTeamOwners) throw new BadRequestException('User not a member of this team');
    const balances = await this.stripeService.getBalanceConnectAccount(team.stripeAccountId);
    return balances;
  }

  async checkTeamMembers(userId: ObjectId, teamId: string) {
    const team = await this.findById(teamId);
    if (!team) throw new BadRequestException('Team not found');
    return team.memberIds.includes(userId) || team.virtualMemberIds.includes(userId);
  }

  async getTeamSupporters(teamId: string, query: { limit?: number; offset?: number; }, user?: UserDto) {
    try {
      const team = await this.TeamModel.findById(teamId);
      if (!team) throw new EntityNotFoundException();

      const visibility = team.boosterVisibility || 'hidden';

      if (visibility === 'hidden') {
        return { data: [], total: 0 };
      }

      if (visibility === 'boosters') {
        if (!user) {
          return { data: [], total: 0 };
        }

        const isOwner = (team.owners || []).some((id) => id.toString() === user._id.toString());
        const isMember = (team.memberIds || []).some((id) => id.toString() === user._id.toString());

        if (!isOwner && !isMember) {
          const subscription = await this.subscriptionService.findOneSubscription({
            userId: user._id,
            teamId: team._id,
            status: 'active',
            expiredAt: { $gt: new Date() }
          });

          if (!subscription) {
            return { data: [], total: 0 };
          }
        }
      }

      const { limit = 100, offset = 0 } = query;

      // Get active subscriptions for this team
      const subscriptions = await this.subscriptionService.findSubscriptionList({
        teamId,
        status: 'active',
        expiredAt: { $gt: new Date() }
      });

      // Paginate results
      const paginatedSubscriptions = subscriptions.slice(offset, offset + limit);

      // Get user details
      const userIds = paginatedSubscriptions.map((sub) => sub.userId);
      const users = await this.userService.findByIds(userIds);

      // Map subscriptions with user info
      const supportersWithInfo = paginatedSubscriptions.map((sub) => {
        const subscriber = users.find((u) => u._id.toString() === sub.userId.toString());
        if (!subscriber || (typeof subscriber.isPublicSupporter !== 'undefined' && !subscriber.isPublicSupporter)) return null;
        return {
          _id: sub._id,
          userInfo: subscriber ? {
            _id: subscriber._id,
            firstName: subscriber.firstName,
            lastName: subscriber.lastName,
            name: subscriber.name
          } : null,
          createdAt: sub.createdAt,
          subscriptionType: sub.subscriptionType
        };
      }).filter((s) => s !== null);

      return {
        data: supportersWithInfo,
        total: subscriptions.length
      };
    } catch (e) {
      throw new HttpException(e?.message || 'Failed to get team supporters', 400);
    }
  }

  async addRoster(payload: MemberTeamPayload): Promise<Team> {
    const {
      teamId, rosterIds, staffIds
    } = payload;
    const team = await this.TeamModel.findById(teamId);
    if (!team) {
      throw new NotFoundException(`Team with ID ${teamId} not found`);
    }
    const athletes = await this.performerService.find({ _id: { $in: rosterIds } });
    if (athletes.length !== rosterIds.length) {
      throw new BadRequestException('Some athletes do not exist');
    }
    // 3. Update Team's Roster
    team.memberIds = [...new Set([...team.memberIds, ...rosterIds])]; // Avoid duplicates
    if (staffIds) {
      team.owners = [...new Set([...team.owners, ...staffIds])];
    }
    await team.save();
    return team;
  }

  public async addRosters(
    payload: AddRostersPayload,
    teamId: string,
    managerId: string | ObjectId
  ) {
    const {
      rostersPayload, emailToUser, textToUser, emailToParent, sendMailTimingMode
    } = payload;
    const existPerformerIds: ObjectId[] = [];
    const virtualMemberIds: ObjectId[] = [];
    const existingPerformerEmails: string[] = [];
    const emails = rostersPayload.map((roster) => roster.email.toLowerCase());
    const existingUsers = await this.userService.checkExistedEmails(emails);
    if (existingUsers) {
      throw new HttpException('Can\'t add boosters as team members, please only add athletes.', 400);
    }
    // performer exist , if not in team => add to team
    // performer not exist => create and add to team
    const existingPerformers = await this.performerService.find({ email: { $in: emails } });
    // eslint-disable-next-line no-restricted-syntax
    await Promise.all(
      existingPerformers.map(async (performer) => {
        // eslint-disable-next-line no-await-in-loop
        const existPerformerInTeam = await this.checkTeamExistPerformer(teamId, performer._id);
        if (existPerformerInTeam) {
          throw new BadRequestException(`Roster with email ${performer.email} already exists in team`);
        }
        const rosterData = rostersPayload.find(
          (r) => r.email.toLowerCase() === performer.email.toLowerCase()
        );
        if (!performer.isVirtualPerformer) {
          performer.parent1Email = rosterData.parent1Email ? rosterData.parent1Email : performer.parent1Email;
          performer.parent2Email = rosterData.parent2Email ? rosterData.parent2Email : performer.parent2Email;
          performer.jersey = rosterData.jersey ? rosterData.jersey : performer.jersey;
          performer.position = rosterData.position ? rosterData.position : performer.position;
          performer.class = rosterData.class ? rosterData.class : performer.class;
          performer.phone = rosterData.phone ? rosterData.phone : performer.phone;
          await performer.save();
          existingPerformerEmails.push(performer.email.toLowerCase());
          existPerformerIds.push(performer._id);
        }
      })
    );
    const team = await this.findById(teamId);
    const newPerformers = rostersPayload
      .filter((roster) => !existingPerformerEmails.includes(roster.email.toLowerCase()))
      .map((roster) => ({
        ...roster,
        email: roster.email.toLowerCase(),
        name: !roster.name ? [roster.firstName || '', roster.lastName || ''].join(' ') : roster.name,
        educationType: team?.educationType || 'College',
        schoolCountry: team?.schoolCountry || '',
        schoolStateCode: team?.schoolStateCode || '',
        schoolState: team?.schoolState || '',
        schoolCity: team?.schoolCity || '',
        schoolName: team?.schoolName || '',
        sport: team?.sport || '',
        education: team?.education || '',
        schoolDistrict: team?.schoolDistrict || '',
        createdAt: new Date(),
        updatedAt: new Date()
      }));

    let insertedNewPerformers = [];
    let virtualPerformers = [];
    if (newPerformers.length > 0) {
      // check exist virtual performers
      const existVirtualPerformers = await this.performerService.find({
        email: { $in: newPerformers.map((p) => p.email) },
        isVirtualPerformer: true
      });
      // filter new performers to insert
      const filteredNewPerformers = newPerformers.filter((np) => !existVirtualPerformers.find((evp) => evp.email === np.email));
      insertedNewPerformers = await this.performerService.insertMany(filteredNewPerformers) || [];
      virtualMemberIds.push(...existVirtualPerformers.map((p) => p._id), ...insertedNewPerformers.map((p) => p._id));
      virtualPerformers = [...existVirtualPerformers, ...insertedNewPerformers];
      if (team.educationType === 'Other') {
        const teamOtherSchool = await this.otherSchoolModel.findOne({ objectType: 'team', objectId: team._id });
        if (teamOtherSchool) {
          await insertedNewPerformers.reduce(async (lp, performer: PerformerDto) => {
            await lp;
            await this.otherSchoolModel.create({
              objectId: performer._id,
              objectType: 'performer',
              displayName: teamOtherSchool.displayName
            });
            return Promise.resolve();
          }, Promise.resolve());
        }
      }
    }

    let pendingPerformers = [];
    if (existingPerformerEmails.length > 0) {
      pendingPerformers = await this.performerService.find({ email: { $in: existingPerformerEmails } }) || [];
    }

    if (emailToParent) {
      await this.queueEventService.publish(
        INVITE_JOIN_TEAM_TO_PARENT_CHANNEL,
        {
          channel: INVITE_JOIN_TEAM_TO_PARENT_CHANNEL,
          eventName: TEAM_EVENT.INVITE_JOIN_TEAM_TO_PARENT,
          data: {
            performerIds: [...existPerformerIds, ...virtualMemberIds],
            managerId,
            teamId
          }
        }
      );
    }

    // send invite to current user
    if (sendMailTimingMode !== 'later') {
      await this.queueEventService.publish(
        INVITE_JOIN_TEAM_CHANNEL,
        {
          channel: INVITE_JOIN_TEAM_CHANNEL,
          eventName: TEAM_EVENT.INVITE_JOIN_TEAM,
          data: {
            performerIds: existPerformerIds,
            managerId,
            teamId
          }
        }
      );
    }

    // send referral to not registered user
    if (emailToUser || textToUser) {
      await this.queueEventService.publish(
        TEAM_REFERRAL_CHANNEL,
        {
          channel: TEAM_REFERRAL_CHANNEL,
          eventName: TEAM_EVENT.TEAM_REFERRAL,
          data: {
            options: {
              emailToUser,
              textToUser,
              emailToParent
            },
            performerIds: virtualMemberIds,
            managerId,
            teamId
          }
        }
      );
    }
    // update lists members
    await this.TeamModel.updateOne(
      { _id: teamId },
      { $addToSet: { virtualMemberIds: { $each: virtualMemberIds }, pendingMemberIds: { $each: existPerformerIds } } }
    );
    return [...virtualPerformers, ...pendingPerformers];
  }

  public async addStaffs(
    payload: StaffsPayload[],
    teamId: string,
    managerId: string | ObjectId
  ) {
    const team = await this.findById(teamId);
    if (!team) {
      throw new EntityNotFoundException('Team not found');
    }

    const existStaffIds: ObjectId[] = [];
    const virtualStaffIds: ObjectId[] = [];
    const existingStaffEmails: string[] = [];

    const emails = payload.map((staff) => staff.email.toLowerCase());

    // Find existing performers
    const existingPerformers = await this.performerService.find({ email: { $in: emails } });

    // Process existing performers
    await Promise.all(
      existingPerformers.map(async (performer) => {
        const staffData = payload.find(
          (s) => s.email.toLowerCase() === performer.email.toLowerCase()
        );

        // Check if already a staff/owner of this team
        const isAlreadyOwner = team.owners?.some((ownerId) => ownerId.toString() === performer._id.toString());
        if (isAlreadyOwner) {
          throw new BadRequestException(`Staff with email ${performer.email} is already a team staff`);
        }

        if (!performer.isVirtualPerformer) {
          // Update performer data
          performer.teamManageIds = [...(performer.teamManageIds || []), teamId];
          performer.updatedAt = new Date();
          await performer.save();

          // Create team role
          const teamRole = new this.TeamRoleModel({
            teamId: new ObjectId(teamId),
            userId: performer._id,
            role: staffData.teamRole || 'unassigned'
          });
          await teamRole.save();

          // Update team owners and performer school roles
          await Promise.all([
            this.TeamModel.updateOne(
              { _id: teamId },
              { $addToSet: { owners: performer._id } }
            ),
            this.performerModel.updateOne(
              { _id: performer._id },
              { $addToSet: { schoolRoles: staffData.teamRole } }
            )
          ]);
          await this.syncFeedOnJoin(performer._id, teamId);
          existingStaffEmails.push(performer.email.toLowerCase());
          existStaffIds.push(performer._id);
        }
      })
    );

    // Create new virtual performers for emails that don't exist
    const newStaffs = payload
      .filter((staff) => !existingStaffEmails.includes(staff.email.toLowerCase()))
      .map((staff) => ({
        ...staff,
        email: staff.email.toLowerCase(),
        name: staff.name || [staff.firstName || '', staff.lastName || ''].join(' '),
        isVirtualPerformer: true,
        status: 'active',
        educationType: team?.educationType || 'College',
        schoolCountry: team?.schoolCountry || '',
        schoolStateCode: team?.schoolStateCode || '',
        schoolState: team?.schoolState || '',
        schoolCity: team?.schoolCity || '',
        schoolName: team?.schoolName || '',
        sport: team?.sport || '',
        education: team?.education || '',
        schoolDistrict: team?.schoolDistrict || '',
        createdAt: new Date(),
        updatedAt: new Date()
      }));

    let insertedNewStaffs = [];
    let virtualStaffs = [];

    if (newStaffs.length > 0) {
      // Check for existing virtual performers
      const existVirtualPerformers = await this.performerService.find({
        email: { $in: newStaffs.map((s) => s.email) },
        isVirtualPerformer: true
      });

      // Filter new performers to insert
      const filteredNewStaffs = newStaffs.filter(
        (ns) => !existVirtualPerformers.find((evp) => evp.email === ns.email)
      );

      insertedNewStaffs = await this.performerService.insertMany(filteredNewStaffs) || [];
      virtualStaffIds.push(
        ...existVirtualPerformers.map((p) => p._id),
        ...insertedNewStaffs.map((p) => p._id)
      );
      virtualStaffs = [...existVirtualPerformers, ...insertedNewStaffs];

      // Create team roles and update team for virtual performers
      await Promise.all(
        [...existVirtualPerformers, ...insertedNewStaffs].map(async (performer) => {
          const staffData = payload.find(
            (s) => s.email.toLowerCase() === performer.email.toLowerCase()
          );

          const teamRole = new this.TeamRoleModel({
            teamId: new ObjectId(teamId),
            userId: performer._id,
            role: staffData?.teamRole || 'unassigned'
          });
          await teamRole.save();

          await Promise.all([
            this.TeamModel.updateOne(
              { _id: teamId },
              { $addToSet: { owners: performer._id } }
            ),
            this.performerModel.updateOne(
              { _id: performer._id },
              {
                $addToSet: { teamManageIds: teamId, schoolRoles: staffData?.teamRole }
              }
            )
          ]);
          await this.syncFeedOnJoin(performer._id, teamId);
        })
      );

      // Handle "Other" school type
      if (team.educationType === 'Other') {
        const teamOtherSchool = await this.otherSchoolModel.findOne({
          objectType: 'team',
          objectId: team._id
        });
        if (teamOtherSchool) {
          await insertedNewStaffs.reduce(async (lp, performer: PerformerDto) => {
            await lp;
            await this.otherSchoolModel.create({
              objectId: performer._id,
              objectType: 'performer',
              displayName: teamOtherSchool.displayName
            });
            return Promise.resolve();
          }, Promise.resolve());
        }
      }
    }

    // Get pending staffs (existing performers)
    let pendingStaffs = [];
    if (existingStaffEmails.length > 0) {
      pendingStaffs = await this.performerService.find({ email: { $in: existingStaffEmails } }) || [];
    }

    // Send invite to existing performers
    if (existStaffIds.length > 0) {
      await this.queueEventService.publish(
        INVITE_JOIN_TEAM_CHANNEL,
        {
          channel: INVITE_JOIN_TEAM_CHANNEL,
          eventName: TEAM_EVENT.INVITE_JOIN_TEAM,
          data: {
            performerIds: existStaffIds,
            managerId,
            teamId
          }
        }
      );
    }

    // Send referral to new (virtual) performers
    if (virtualStaffIds.length > 0) {
      await this.queueEventService.publish(
        TEAM_REFERRAL_CHANNEL,
        {
          channel: TEAM_REFERRAL_CHANNEL,
          eventName: TEAM_EVENT.TEAM_REFERRAL,
          data: {
            options: {
              emailToUser: true,
              textToUser: false,
              emailToParent: false
            },
            performerIds: virtualStaffIds,
            managerId,
            teamId
          }
        }
      );
    }

    // Return all staffs with their roles
    const allStaffs = [...virtualStaffs, ...pendingStaffs];
    return Promise.all(
      allStaffs.map(async (performer) => {
        const staffData = payload.find(
          (s) => s.email.toLowerCase() === performer.email.toLowerCase()
        );
        return { ...new PerformerDto(performer), teamRole: staffData?.teamRole || 'unassigned' };
      })
    );
  }

  async checkTeamExistPerformer(teamId: string | Types.ObjectId, performerId: string | Types.ObjectId): Promise<boolean> {
    const countExistPerformer = await this.TeamModel.countDocuments({
      _id: teamId,
      $or: [
        { memberIds: performerId },
        { virtualMemberIds: performerId },
        { pendingMemberIds: performerId }
      ]
    });
    return countExistPerformer > 0;
  }

  async acceptJoinTeam(referralCode: string) {
    const referral = await this.referralModel.findOne({ code: referralCode });
    if (!referral || referral.status === 'completed') {
      throw new BadRequestException('Referral code not found');
    }
    const [performer, team] = await Promise.all([
      this.performerModel.findById(referral.userId),
      this.findById(referral.teamId)
    ]);
    if (!performer) {
      throw new BadRequestException('Performer not found');
    }
    if (!team) {
      throw new BadRequestException('Team not found');
    }
    await this.TeamModel.updateOne({ _id: team._id }, { $addToSet: { memberIds: performer._id }, $pull: { pendingMemberIds: performer._id } });
    await this.performerModel.updateOne({ _id: performer._id }, { $addToSet: { teamIds: team._id } });
    // track subscribe team via referral
    await this.actionTrackingService.create({
      actionObjectId: performer._id,
      type: 'subscribe-team',
      inviteCode: referral.code,
      targetId: team._id
    });
    await this.syncFeedOnJoin(performer._id, team._id);
    const responseUrl = `${process.env.USER_URL}/team/${team.slug}?status=success-join`;
    return responseUrl;
  }

  async respondJoinTeamInvitation(payload: ResponseJoinTeamPayload) {
    const { action, inviteCode, messageId } = payload;

    if (![TEAM_ACTION.ACCEPT_JOIN_TEAM, TEAM_ACTION.REJECT_JOIN_TEAM].includes(action)) {
      return;
    }
    const referral = await this.referralModel.findOne({ code: inviteCode });
    if (!referral || referral.status === 'completed') {
      throw new BadRequestException('Referral code not found');
    }
    const [performer, team] = await Promise.all([
      this.performerModel.findById(referral.userId),
      this.findById(referral.teamId)
    ]);
    if (!performer) {
      throw new BadRequestException('Performer not found');
    }
    if (!team) {
      throw new BadRequestException('Team not found');
    }
    if (action === TEAM_ACTION.ACCEPT_JOIN_TEAM) {
      await this.TeamModel.updateOne({ _id: team._id }, { $addToSet: { memberIds: performer._id }, $pull: { pendingMemberIds: performer._id } });
      await this.performerModel.updateOne({ _id: performer._id }, { $addToSet: { teamIds: team._id } });
      await this.syncFeedOnJoin(performer._id, team._id);
    }
    await this.referralModel.updateOne({ code: inviteCode }, { status: action === TEAM_ACTION.ACCEPT_JOIN_TEAM ? 'completed' : 'rejected' });
    await this.messageService.updateOne(
      { _id: messageId },
      {
        $set: { 'buttons.$[elem].status': 'completed' }
      },
      {
        arrayFilters: [
          { 'elem.status': 'pending' }
        ]
      }
    );
    return { success: true };
  }

  public async uploadMemberAvatar(user: UserDto, performerId: string | Types.ObjectId, file: FileDto) {
    // currently only uploads are allowed for virtual members
    const team = await this.findOne({ creatorId: user._id.toString(), virtualMemberIds: toObjectId(performerId) });
    if (!team) {
      throw new ForbiddenException();
    }
    return this.performerService.updateAvatar(performerId, file);
  }

  public async uploadMemberCover(user: UserDto, performerId: string | Types.ObjectId, file: FileDto) {
    // currently only uploads are allowed for virtual members
    const team = await this.findOne({ creatorId: user._id.toString(), virtualMemberIds: toObjectId(performerId) });
    if (!team) {
      throw new ForbiddenException();
    }
    return this.performerService.updateCover(performerId, file);
  }

  public async checkIsCoach(sourceId: string | Types.ObjectId): Promise<boolean> {
    const exists = await this.TeamRoleModel.exists({
      userId: sourceId,
      role: 'coach'
    });
    return !!exists;
  }

  public async checkIsTeamStaff(sourceId: string | Types.ObjectId): Promise<boolean> {
    const exists = await this.TeamRoleModel.exists({
      userId: sourceId
    });
    return !!exists;
  }

  // public async findCoaches(sourceIds: string[] | Types.ObjectId[]): Promise<any> {
  //   const coaches = await this.TeamRoleModel.find({
  //     userId: { $in: sourceIds },
  //     role: 'coach'
  //   });
  //   return coaches;
  // }

  public async findCoachRoleByTeamId(teamId: string | Types.ObjectId): Promise<any> {
    const coach = await this.TeamRoleModel.find({
      teamId,
      role: 'coach'
    });
    return coach;
  }

  public async checkInvitedByCoach(sourceId: string | Types.ObjectId): Promise<boolean> {
    const invitedByCoach = await this.referralModel.aggregate([
      {
        $match: {
          userId: sourceId,
          status: 'completed'
        }
      },
      {
        $lookup: {
          from: 'teamroles',
          localField: 'sponsorId',
          foreignField: 'userId',
          as: 'sponsorRoles'
        }
      },
      {
        $unwind: '$sponsorRoles'
      },
      {
        $match: {
          'sponsorRoles.role': 'coach'
        }
      },
      {
        $limit: 1
      }
    ]);
    return invitedByCoach.length > 0;
  }

  public async csvboxCallhook(payload: Record<string, string>[]) {
    if (!payload?.length) return;
    await payload.reduce(async (lp, csv: any) => {
      await lp;
      const rowData = csv.row_data;
      const userExisted = await this.userService.checkExistedEmailorUsername(rowData);
      if (userExisted) return;
      const teamId = toObjectId(csv.custom_fields.team_id);
      const team = await this.findOne({ _id: teamId, creatorId: csv.custom_fields.user_id });
      if (!team) return;
      const managerId = toObjectId(csv.custom_fields.user_id);
      const performerExisted = await this.performerService.findOne({ email: rowData.email });
      if (performerExisted && !performerExisted.isVirtualPerformer) {
        if (!performerExisted.parent1Email) {
          performerExisted.parent1Email = rowData.parent1Email.toLowerCase();
          if (rowData.parent1Email) performerExisted.updatedAt = new Date();
        }
        if (!performerExisted.parent2Email) {
          performerExisted.parent2Email = rowData.parent2Email.toLowerCase();
          if (rowData.parent2Email) performerExisted.updatedAt = new Date();
        }
        await performerExisted.save();
        // performer already exists
        await this.TeamModel.updateOne(
          { _id: teamId },
          { $addToSet: { pendingMemberIds: performerExisted._id } }
        );
        const existedInTeam = await this.checkTeamExistPerformer(teamId, performerExisted._id);
        if (!existedInTeam) {
          await this.queueEventService.publish(
            INVITE_JOIN_TEAM_CHANNEL,
            {
              channel: INVITE_JOIN_TEAM_CHANNEL,
              eventName: TEAM_EVENT.INVITE_JOIN_TEAM,
              data: {
                performerIds: [performerExisted._id],
                managerId,
                teamId
              }
            }
          );
        }
      } else {
        // performer does not exist, add new
        const existedEmail = await this.performerService.checkExistedEmailorUsername(rowData);
        if (existedEmail) return;
        const newPerformerPayload = {
          ...rowData,
          email: rowData.email.toLowerCase(),
          name: !rowData.name ? [rowData.firstName || '', rowData.lastName || ''].join(' ') : rowData.name,
          phone: normalizeUSPhoneNumber(rowData.phone),
          parent1Email: rowData.parent1Email.toLowerCase(),
          parent2Email: rowData.parent2Email.toLowerCase(),
          isVirtualPerformer: true,
          status: 'active',
          sport: team.sport,
          educationType: team.educationType,
          education: team.education,
          schoolCity: team.schoolCity,
          schoolName: team?.schoolName || '',
          schoolDistrict: team.schoolDistrict,
          schoolStateCode: team?.schoolStateCode || '',
          schoolState: team.schoolState,
          schoolCountry: team.schoolCountry,
          country: team.schoolCountry || 'US',
          state: team.schoolState,
          city: team.schoolCity,
          createdAt: new Date(),
          updatedAt: new Date()
        };
        const newPerformer = await this.performerService.insertOne(newPerformerPayload);
        if (team.educationType === 'Other') {
          const teamOtherSchool = await this.otherSchoolModel.findOne({ objectType: 'team', objectId: team._id });
          if (teamOtherSchool) {
            await this.otherSchoolModel.create({
              objectId: newPerformer._id,
              objectType: 'performer',
              displayName: teamOtherSchool.displayName
            });
          }
        }
        await this.TeamModel.updateOne(
          { _id: teamId },
          { $addToSet: { virtualMemberIds: newPerformer._id } }
        );
        if (rowData.emailNewUser === 'yes' || rowData.textNewUser === 'yes') {
          await this.queueEventService.publish(
            TEAM_REFERRAL_CHANNEL,
            {
              channel: TEAM_REFERRAL_CHANNEL,
              eventName: TEAM_EVENT.TEAM_REFERRAL,
              data: {
                options: {
                  emailToUser: rowData.emailNewUser === 'yes',
                  textToUser: rowData.textNewUser === 'yes'
                },
                performerIds: [newPerformer._id],
                managerId,
                teamId
              }
            }
          );
        }
      }
      return Promise.resolve();
    }, Promise.resolve());
  }

  public async adminHandleJoinTeam(teamId: string | ObjectId, performerId: string | ObjectId, payload: AdminHandleJoinTeamPayload) {
    const team = await this.TeamModel.findById(teamId);
    if (!team) throw new NotFoundException();
    const performer = await this.performerService.findById(performerId);
    const { action } = payload;
    switch (action) {
      case 'accept':
        // await this.TeamModel.updateOne(
        //   { _id: team._id },
        //   {
        //     $addToSet: { memberIds: performer._id },
        //     $pull: {
        //       pendingMemberIds: performer._id,
        //       virtualMemberIds: performer._id
        //     }
        //   }
        // );
        break;
      case 'reject':
        await this.referralModel.deleteOne({ userId: performer._id, teamId: team._id });
        await this.TeamModel.updateOne(
          { _id: team._id },
          {
            $pull: {
              pendingMemberIds: performer._id,
              virtualMemberIds: performer._id
            }
          }
        );
        break;
      default:
        break;
    }
  }

  public async toggleModerationBehaviorStatus(slug: string, user: UserDto) {
    const query = !isObjectId(slug) ? {
      slug: slug.trim()
    } : { _id: slug };
    const team = await this.TeamModel.findOne(query).lean();
    if (!team) throw new NotFoundException('Team not found');
    const isOwner = (team.owners || []).some((id) => id.toString() === user._id.toString());
    if (!isOwner) throw new ForbiddenException();
    return this.TeamModel.updateOne(
      { _id: team._id },
      { $set: { manualModerationAllPosts: !team.manualModerationAllPosts } }
    );
  }

  public async deleteMember(teamId: string | ObjectId, memberId: string | ObjectId, user: UserDto) {
    const team = await this.TeamModel.findById(teamId);
    if (!team) throw new NotFoundException('Team not found');
    if (!team.memberIds.map((id) => id.toString()).includes(memberId.toString())) {
      throw new BadRequestException('Member not in team');
    }
    if (!team.owners.map((id) => id.toString()).includes(user._id.toString())) {
      throw new ForbiddenException();
    }
    await Promise.all([
      this.TeamModel.updateOne(
        { _id: team._id },
        {
          $pull: { memberIds: toObjectId(memberId) },
          updatedAt: new Date()
        }
      ),
      this.performerModel.updateOne(
        { _id: memberId },
        { $pull: { teamIds: team._id } }
      )
    ]);
    await this.syncFeedOnLeave(memberId, teamId);
    return true;
  }

  public async handlePinFeed(teamId: string, feedId: string, user: UserDto) {
    const team = await this.TeamModel.findById(teamId);
    if (!team) throw new EntityNotFoundException();
    const feed = await this.feedService.findById(feedId);
    if (!feed) throw new EntityNotFoundException();
    if (!team.owners.map((id) => id.toString()).includes(user._id.toString())) {
      throw new ForbiddenException();
    }

    const result = await this.feedService.togglePinFeedSource(feedId, team._id, 'team');
    return {
      isPin: result.isPinned
    };
  }

  public async reSendInvite(teamId: string | ObjectId, memberId: string | ObjectId, user: UserDto) {
    const team = await this.TeamModel.findById(teamId);
    if (!team) throw new NotFoundException('Team not found');
    if (!team.owners.includes(user._id)) {
      throw new ForbiddenException();
    }
    const performer = await this.performerService.findById(memberId);
    // resend to virtual member
    if (team.virtualMemberIds.includes(performer._id)) {
      await this.queueEventService.publish(
        TEAM_REFERRAL_CHANNEL,
        {
          channel: TEAM_REFERRAL_CHANNEL,
          eventName: TEAM_EVENT.TEAM_REFERRAL,
          data: {
            options: {
              emailToUser: true,
              textToUser: true
            },
            performerIds: [performer._id],
            managerId: user._id,
            teamId
          }
        }
      );
    }
    // resend to pending member
    if (team.pendingMemberIds.includes(performer._id)) {
      await this.queueEventService.publish(
        INVITE_JOIN_TEAM_CHANNEL,
        {
          channel: INVITE_JOIN_TEAM_CHANNEL,
          eventName: TEAM_EVENT.INVITE_JOIN_TEAM,
          data: {
            performerIds: [performer._id],
            managerId: user._id,
            teamId
          }
        }
      );
    }
    return true;
  }

  public async popularTeams(teams): Promise<TeamDto[]> {
    const data = teams.reduce(async (cb, t) => {
      const results = await cb;
      const team = new TeamDto(t);
      const [owners, members, logo] = await Promise.all([
        this.performerService.findByIds(team.owners),
        this.performerService.findByIds(team.memberIds),
        this.fileService.findById(team?.logoId)
      ]);
      team.coaches = owners;
      team.members = members;
      if (logo) {
        team.logo = {
          url: logo.getUrl(),
          mimeType: logo.mimeType
        };
      }
      results.push(team);
      return results;
    }, [] as any);
    return data;
  }

  public async findTeamsByHighSchoolName(schoolName: string): Promise<TeamDto[]> {
    const string = addSpacesCamelCase(schoolName);
    const teams = await this.TeamModel
      .find({ schoolName: string })
      .lean();
    const data = await this.popularTeams(teams);

    return data;
  }

  public async findTeamsByCollegeId(collegeId: string): Promise<any> {
    const teams = await this.TeamModel
      .find({ education: collegeId })
      .lean();
    const data = await this.popularTeams(teams);

    return data;
  }

  public async checkStaffExistInAnyTeam(ownerId: string | ObjectId) {
    const exists = await this.TeamModel
      .exists({ owners: { $in: [ownerId] } })
      .lean();

    return !!exists;
  }

  public async checkStaffExistInTeams(ownerId: string | ObjectId, teamIds: (string | ObjectId)[]) {
    if (!teamIds || !teamIds.length) return false;
    const exists = await this.TeamModel
      .exists({ _id: { $in: teamIds }, owners: { $in: [ownerId] } })
      .lean();
    return !!exists;
  }

  private async syncFeedOnJoin(performerId: any, teamId: any) {
    try {
      await this.feedService.syncFeedsOnJoinTeam(performerId, teamId);
    } catch (e) {
      //
    }
  }

  private async syncFeedOnLeave(performerId: any, teamId: any) {
    try {
      await this.feedService.syncFeedsOnLeaveTeam(performerId, teamId);
    } catch (e) {
      //
    }
  }
}
