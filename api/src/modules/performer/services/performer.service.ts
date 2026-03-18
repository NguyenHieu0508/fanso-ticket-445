/* eslint-disable no-param-reassign */
import {
  BadRequestException,
  HttpException,
  Inject,
  Injectable,
  forwardRef
} from '@nestjs/common';
import { validate } from 'class-validator';
import { plainToInstance } from 'class-transformer';
import { merge, omit, startCase } from 'lodash';
import * as moment from 'moment';
import { Model, Types } from 'mongoose';
import {
  EntityNotFoundException, ForbiddenException,
  PageableData,
  QueueEventService,
  SearchRequest,
  StringHelper,
  getConfig
} from 'src/kernel';
import { EVENT, STATUS } from 'src/kernel/constants';
import {
  deepTrim, isObjectId, randomString, toObjectId
} from 'src/kernel/helpers/string.helper';
import { QueueEvent } from 'src/kernel/infras/queue/constants';
import { AuthService } from 'src/modules/auth/services';
import { AuthCreateDto } from 'src/modules/auth/dtos';
import { PerformerBlockService } from 'src/modules/block/services';
import { FileDto } from 'src/modules/file';
import { REF_TYPE } from 'src/modules/file/constants';
import { FILE_EVENT, FileService } from 'src/modules/file/services';
import { FollowService } from 'src/modules/follow/services/follow.service';
import { MailerService } from 'src/modules/mailer';
import {
  ATHLETE_SIGNUP_CHANNEL,
  DELETE_PERFORMER_CHANNEL, PERFORMER_STATUSES,
  PERFORMER_UPDATE_STATUS_CHANNEL
} from 'src/modules/performer/constants';
import { REACTION, REACTION_TYPE } from 'src/modules/reaction/constants';
import { SettingService } from 'src/modules/settings';
import { SETTING_KEYS } from 'src/modules/settings/constants';
import { Storage } from 'src/modules/storage/contants';
import { SubscriptionService } from 'src/modules/subscription/services/subscription.service';
import { UserDto } from 'src/modules/user/dtos';
import { UserService } from 'src/modules/user/services';
import { StripeService } from 'src/modules/payment/services';
import { TeamService } from 'src/modules/team/services';
import { TwilioService } from 'src/modules/twilio/services/twilio.service';
// import { BoosterGroupService } from 'src/modules/booster-group/services';
import { BoosterGroupService } from 'src/modules/booster-group/services';
import { TeamDto } from 'src/modules/team/dtos';
import { ReactionService } from 'src/modules/reaction/services';
import { PerformerDto } from '../dtos';
import {
  EmailExistedException,
  UsernameExistedException
} from '../exceptions';
import {
  BankingModel,
  OtherSchoolModel,
  PaymentGatewaySettingModel,
  PerformerModel,
  ReferralModel,
  SchoolModel,
  SportModel
} from '../models';
import {
  BankingSettingPayload,
  CommissionSettingPayload,
  NonUserCreatePayload,
  PaymentGatewaySettingPayload,
  PerformerCreatePayload,
  PerformerRegisterPayload,
  PerformerUpdatePayload,
  SchoolCreatePayload,
  SelfUpdatePayload
} from '../payloads';
import {
  OTHER_SCHOOL_PROVIDER,
  PERFORMER_BANKING_SETTING_MODEL_PROVIDER,
  PERFORMER_MODEL_PROVIDER,
  PERFORMER_PAYMENT_GATEWAY_SETTING_MODEL_PROVIDER,
  REFERRAL_PROVIDER,
  SCHOOL_PROVIDER,
  SPORT_PROVIDER
} from '../providers';

const defaultUserName = `creator-${randomString(8, '0123456789')}`;

@Injectable()
export class PerformerService {
  constructor(
    @Inject(forwardRef(() => FollowService))
    private readonly followService: FollowService,
    @Inject(forwardRef(() => PerformerBlockService))
    private readonly performerBlockService: PerformerBlockService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @Inject(forwardRef(() => AuthService))
    private readonly authService: AuthService,
    @Inject(forwardRef(() => ReactionService))
    private readonly reactionService: ReactionService,
    @Inject(forwardRef(() => SettingService))
    private readonly settingService: SettingService,
    @Inject(forwardRef(() => FileService))
    private readonly fileService: FileService,
    @Inject(forwardRef(() => SubscriptionService))
    private readonly subscriptionService: SubscriptionService,
    @Inject(forwardRef(() => StripeService))
    private readonly stripeService: StripeService,
    @Inject(forwardRef(() => TeamService))
    private readonly teamService: TeamService,
    @Inject(forwardRef(() => BoosterGroupService))
    private readonly boosterGroupService: BoosterGroupService,
    @Inject(PERFORMER_MODEL_PROVIDER)
    private readonly performerModel: Model<PerformerModel>,
    @Inject(REFERRAL_PROVIDER)
    private readonly referralModel: Model<ReferralModel>,
    @Inject(SCHOOL_PROVIDER)
    private readonly schoolModel: Model<SchoolModel>,
    @Inject(SPORT_PROVIDER)
    private readonly sportModel: Model<SportModel>,
    private readonly queueEventService: QueueEventService,
    private readonly mailService: MailerService,
    @Inject(PERFORMER_PAYMENT_GATEWAY_SETTING_MODEL_PROVIDER)
    private readonly paymentGatewaySettingModel: Model<PaymentGatewaySettingModel>,
    @Inject(PERFORMER_BANKING_SETTING_MODEL_PROVIDER)
    private readonly bankingSettingModel: Model<BankingModel>,
    @Inject(OTHER_SCHOOL_PROVIDER)
    private readonly otherSchoolModel: Model<OtherSchoolModel>,
    private readonly twilioService: TwilioService
  ) {
    this.queueEventService.subscribe(
      'CONVERT_WELCOME_VIDEO_CHANNEL',
      'FILE_PROCESSED_TOPIC',
      this.handleWelcomeVideoFile.bind(this)
    );
  }

  public async handleWelcomeVideoFile({ data: event }: QueueEvent<Record<string, any>>) {
    const { eventName } = event;
    if (eventName !== FILE_EVENT.VIDEO_PROCESSED) {
      return;
    }
    const { performerId } = event.data.meta;
    const [performer, file] = await Promise.all([
      this.performerModel.findById(performerId),
      this.fileService.findById(event.data.fileId)
    ]);
    if (!performer) {
      // TODO - delete file?
      await this.fileService.remove(event.data.fileId);
      return;
    }

    performer.welcomeVideoPath = file.getUrl();
    await performer.save();
  }

  public async checkExistedEmailorUsername(payload) {
    const data = payload?.username ? await this.performerModel.countDocuments({ username: payload.username.trim().toLowerCase() })
      : await this.performerModel.countDocuments({ email: payload.email.toLowerCase() });
    return data;
  }

  public async findById(
    id: string | Types.ObjectId
  ): Promise<PerformerDto> {
    const model = await this.performerModel.findById(id);
    if (!model) return null;
    return new PerformerDto(model);
  }

  public async findByStripeId(
    id: string | Types.ObjectId
  ): Promise<PerformerDto> {
    const model = await this.performerModel.findOne({ stripeAccountId: id });
    if (!model) return null;
    return new PerformerDto(model);
  }

  public async findOne(query) {
    const data = await this.performerModel.findOne(query);
    return data;
  }

  public async find(query) {
    const data = await this.performerModel.find(query);
    return data;
  }

  public async updateOne(query: any, params: any, options = {}): Promise<any> {
    return this.performerModel.updateOne(query, params, options);
  }

  public async updateMany(query: any, params: any, options = {}): Promise<any> {
    return this.performerModel.updateMany(query, params, options);
  }

  public async insertMany(payload): Promise<any> {
    return this.performerModel.insertMany(payload);
  }

  public async insertOne(payload): Promise<any> {
    return this.performerModel.create(payload);
  }

  public async getPerformerSupporters(username: string, query: { limit?: number; offset?: number; }, user?: UserDto) {
    const queryCond = !isObjectId(username) ? { username: username.trim() } : { _id: username };
    const performer = await this.performerModel.findOne(queryCond);
    if (!performer) throw new EntityNotFoundException();

    const visibility = performer.boosterVisibility || 'hidden';

    if (visibility === 'hidden') {
      return { data: [], total: 0 };
    }

    if (visibility === 'boosters') {
      if (!user) {
        throw new ForbiddenException();
      }
      const isOwner = performer._id.toString() === user._id.toString();
      let hasAccess = isOwner;

      if (!hasAccess && user.roles && (user.roles.includes('admin') || user.roles.includes('sub-admin'))) {
        hasAccess = true;
      }

      if (!hasAccess) {
        const subscription = await this.subscriptionService.findOneSubscription({
          userId: user._id,
          performerId: performer._id,
          status: 'active',
          expiredAt: { $gt: new Date() }
        });
        if (!subscription) throw new ForbiddenException();
      }
    }

    const { limit = 100, offset = 0 } = query;
    const subscriptions = await this.subscriptionService.findSubscriptionList({
      performerId: performer._id,
      status: 'active',
      expiredAt: { $gt: new Date() }
    });

    const userIds = subscriptions.map((s) => s.userId);
    const users = await this.userService.findByIds(userIds);
    const supportersWithInfo = subscriptions.map((s) => {
      const supporterUser = users.find((u) => u._id.toString() === s.userId.toString());
      if (!supporterUser || (typeof supporterUser.isPublicSupporter !== 'undefined' && !supporterUser.isPublicSupporter)) return null;
      return {
        ...s,
        userInfo: supporterUser?.toResponse ? supporterUser.toResponse() : supporterUser
      };
    }).filter((s) => s && s.userInfo);

    const data = supportersWithInfo.slice(offset, offset + limit);

    return {
      data,
      total: supportersWithInfo.length
    };
  }

  public async findByUsername(
    username: string,
    countryCode?: string,
    user?: UserDto
  ): Promise<PerformerDto> {
    const query = !isObjectId(username) ? {
      username: username.trim()
    } : { _id: username };
    const model = await this.performerModel.findOne(query).lean();
    if (!model || (model.hideAccount && model._id.toString() !== user._id.toString())) throw new EntityNotFoundException();

    let isBlocked = false;
    if (countryCode && `${user?._id}` !== `${model._id}` && !user?.isPerformer) {
      isBlocked = await this.performerBlockService.checkBlockedCountryByIp(model._id, countryCode);
      if (isBlocked) {
        throw new HttpException('Your country has been blocked by this athlete', 403);
      }
    }
    const dto = new PerformerDto(model);

    let isBlockedByPerformer = false;
    let isBookMarked = null;
    let isSubscribed = null;
    let isFollowed = null;
    let subscriptionTeams = [];
    if (user) {
      isBlockedByPerformer = `${user?._id}` !== `${model._id}` && !user?.isPerformer && await this.performerBlockService.checkBlockedByPerformer(
        model._id,
        user._id
      );
      if (isBlockedByPerformer) throw new HttpException('You has been blocked by this athlete', 403);
      isBookMarked = await this.reactionService.findOneQuery({
        objectType: REACTION_TYPE.PERFORMER, objectId: model._id, createdBy: user._id, action: REACTION.BOOKMARK
      });
      const teams = await this.teamService.findByAthleteId(model._id);
      const teamIds = teams.map((t) => t._id);
      const [subscription, following, subscriptionTeamData] = await Promise.all([
        this.subscriptionService.findOneSubscription({
          performerId: model._id,
          userId: user._id
        }),
        this.followService.findOne({ followerId: user._id, followingId: model._id }),
        teams.length ? this.subscriptionService.findSubscriptionList({
          userId: user._id,
          teamId: teamIds
        }) : []
      ]);
      subscriptionTeams = subscriptionTeamData;
      if (subscription) {
        isSubscribed = moment().isBefore(subscription.expiredAt);
        if (subscription.usedFreeSubscription) {
          dto.isFreeSubscription = false;
        }
      }
      isFollowed = following;
      isSubscribed = (subscription && moment().isBefore(subscription.expiredAt)) || false;
    }
    const [schoolInfo, sportInfo, teams, stripeInfo, boosterGroup, virtualTeamMember, avatarFile, coverFile] = await Promise.all([
      this.findSchoolById(model.education),
      this.findSportBySlug(model.sport),
      this.teamService.findByAthleteId(model._id),
      this.stripeService.getAccountPublicInfo(model._id),
      this.boosterGroupService.findBySourceId(model._id),
      this.teamService.findOne({ creatorId: user?._id?.toString(), virtualMemberIds: model._id }),
      this.fileService.findById(dto.avatarId),
      this.fileService.findById(dto.coverId)
    ]);

    const teamStripeAccountIds = teams.map((s) => s.stripeAccountId);
    const teamStripeAccounts = await this.stripeService.getAccountsPublicInfo(teamStripeAccountIds);

    const teamArray = await teams.reduce(async (cb, t) => {
      const results = await cb;
      const team = new TeamDto(t);
      const teamStripeAccount = teamStripeAccounts.find((s) => `${s.teamId}` === `${team._id}`);
      const subscriptionTeam = subscriptionTeams.find((s) => `${s.teamId}` === `${team._id}`);
      team.isTeamSubscribed = subscriptionTeam && moment().isBefore(subscriptionTeam.expiredAt);
      team.stripeInfo = teamStripeAccount;
      const logo = await this.fileService.findById(team?.logoId);
      if (logo) {
        team.logo = {
          url: await logo.getUrl(),
          mimeType: logo.mimeType
        };
      }
      results.push(team);
      return results;
    }, [] as any);

    dto.teams = teamArray;
    dto.educationInfo = schoolInfo;
    dto.sport = sportInfo;
    dto.stripeInfo = stripeInfo;
    dto.isSubscribed = !!isSubscribed;
    dto.isBookMarked = !!isBookMarked;
    dto.isFollowed = !!isFollowed;
    dto.hasInvitedUsers = !!boosterGroup?.boosterIds?.length
      || !!boosterGroup?.pendingBoosterIds?.length
      || !!boosterGroup?.virtualBoosterIds?.length;
    if (virtualTeamMember) {
      dto.isVirtualMemberOfTeam = !!virtualTeamMember;
    }
    if (user && user.roles && user.roles.some((r: string) => r === 'admin' || r === 'sub-admin')) {
      dto.isSubscribed = true;
    }
    if (model.welcomeVideoId) {
      const welcomeVideo = await this.fileService.findById(
        model.welcomeVideoId
      );
      dto.welcomeVideoPath = welcomeVideo ? welcomeVideo.getUrl() : '';
      dto.welcomeVideoPath && await this.performerModel.updateOne({ _id: model._id }, { welcomeVideoPath: dto.welcomeVideoPath });
    }
    // Athlete uploaded the avatar and cover himself, not the coach. Coach has photo upload feature for virtual athlete
    dto.isUploadedAvatar = avatarFile?.createdBy?.toString() === dto._id.toString();
    dto.isUploadedCover = coverFile?.createdBy?.toString() === dto._id.toString();
    await this.increaseViewStats(dto._id);
    return dto;
  }

  public async findByEmail(email: string): Promise<PerformerDto> {
    if (!email) {
      return null;
    }
    const model = await this.performerModel.findOne({
      email: email.toLowerCase()
    });
    if (!model) return null;
    return new PerformerDto(model);
  }

  public async findHiddenAccounts() {
    const hideAccounts = await this.performerModel.find({
      hideAccount: true
    });
    return hideAccounts;
  }

  public async findByIds(ids: any[]): Promise<PerformerDto[]> {
    const performers = await this.performerModel
      .find({
        _id: {
          $in: ids
        }
      })
      .lean()
      .exec();
    return performers.map((p) => new PerformerDto(p));
  }

  public async getDetails(id: string, jwToken: string): Promise<PerformerDto> {
    const performer = await this.performerModel.findById(id);
    if (!performer) {
      throw new EntityNotFoundException();
    }
    const [
      documentVerification, idVerification, welcomeVideo
    ] = await Promise.all([
      performer.documentVerificationId && this.fileService.findById(performer.documentVerificationId),
      performer.idVerificationId && this.fileService.findById(performer.idVerificationId),
      performer.welcomeVideoId && this.fileService.findById(performer.welcomeVideoId)
    ]);
    const [
      paypalSetting,
      blockCountries,
      bankingInformation,
      ccbillSetting,
      sportInfo,
      schoolInfo,
      stripeInfo,
      otherSchool,
      teams,
      boosterGroup,
      isCoach,
      isTeamStaff,
      invitedByCoach,
      avatarFile,
      coverFile
    ] = await Promise.all([
      this.paymentGatewaySettingModel.findOne({ performerId: id, key: 'paypal' }),
      this.performerBlockService.findOneBlockCountriesByQuery({ sourceId: id }),
      this.getBankInfo(performer._id),
      this.paymentGatewaySettingModel.findOne({ performerId: id, key: 'ccbill' }),
      this.findSportBySlug(performer.sport),
      this.findSchoolById(performer.education),
      this.stripeService.getAccountPublicInfo(performer._id),
      this.otherSchoolModel.findOne({ objectId: performer._id }),
      this.teamService.findByAthleteId(performer._id),
      this.boosterGroupService.findBySourceId(performer._id),
      this.teamService.checkIsCoach(performer._id),
      this.teamService.checkIsTeamStaff(performer._id),
      this.teamService.checkInvitedByCoach(performer._id),
      this.fileService.findById(performer.avatarId),
      this.fileService.findById(performer.coverId)
    ]);

    const teamStripeAccountIds = teams
      .filter((t) => t.owners.includes(id) && t.stripeAccountId)
      .map((t) => t.stripeAccountId);

    const hasTeamRestrictedStripeAccount = !!(await this.stripeService.hasRestrictedStripeAccount(teamStripeAccountIds));

    // TODO - update kernel for file dto
    const dto = new PerformerDto(performer);
    dto.avatar = dto.avatarPath ? FileDto.getPublicUrl(dto.avatarPath) : null; // TODO - get default avatar
    dto.cover = dto.coverPath ? FileDto.getPublicUrl(dto.coverPath) : null;
    dto.welcomeVideoName = welcomeVideo ? welcomeVideo.name : null;
    dto.welcomeVideoPath = welcomeVideo ? welcomeVideo.getUrl() : null;
    if (idVerification) {
      let fileUrl = idVerification.getUrl(true);
      if (idVerification.server !== Storage.S3) {
        fileUrl = `${fileUrl}?performerId=${performer._id}&token=${jwToken}`;
      }
      dto.idVerification = {
        _id: idVerification._id,
        url: fileUrl,
        mimeType: idVerification.mimeType
      };
    }
    if (documentVerification) {
      let fileUrl = documentVerification.getUrl(true);
      if (documentVerification.server !== Storage.S3) {
        fileUrl = `${fileUrl}?performerId=${performer._id}&token=${jwToken}`;
      }
      dto.documentVerification = {
        _id: documentVerification._id,
        url: fileUrl,
        mimeType: documentVerification.mimeType
      };
    }
    dto.paypalSetting = paypalSetting;
    dto.stripeInfo = stripeInfo;
    dto.blockCountries = blockCountries;
    dto.bankingInformation = bankingInformation;
    dto.ccbillSetting = ccbillSetting;
    dto.educationInfo = schoolInfo;
    dto.sport = sportInfo;
    if (otherSchool) {
      dto.otherSchool = otherSchool;
    }
    dto.teams = teams;
    dto.hasInvitedUsers = !!boosterGroup?.boosterIds?.length;
    dto.isCoach = isCoach;
    dto.isTeamStaff = isTeamStaff;
    dto.canPostContentWithoutVerify = isCoach || invitedByCoach;
    dto.isUploadedAvatar = avatarFile?.createdBy?.toString() === dto._id.toString();
    dto.isUploadedCover = coverFile?.createdBy?.toString() === dto._id.toString();
    dto.hasTeamRestrictedStripeAccount = hasTeamRestrictedStripeAccount;
    return dto;
  }

  public async delete(id: string) {
    if (!StringHelper.isObjectId(id)) throw new ForbiddenException();
    const performer = await this.performerModel.findById(id);
    if (!performer) throw new EntityNotFoundException();
    await this.performerModel.deleteOne({ _id: id });
    await this.queueEventService.publish(DELETE_PERFORMER_CHANNEL, {
      channel: DELETE_PERFORMER_CHANNEL,
      eventName: EVENT.DELETED,
      data: new PerformerDto(performer).toResponse()
    });
    return { deleted: true };
  }

  public async create(
    payload: PerformerCreatePayload
  ): Promise<PerformerDto> {
    const data = deepTrim({
      ...payload,
      updatedAt: new Date(),
      createdAt: new Date()
    }) as any;
    const countPerformerUsername = await this.performerModel.countDocuments({
      username: data.username.trim().toLowerCase()
    });
    const countUserUsername = await this.userService.checkExistedEmailorUsername({ username: data.username });
    if (countPerformerUsername || countUserUsername) {
      throw new UsernameExistedException();
    }

    const countPerformerEmail = await this.performerModel.countDocuments({
      email: data.email.toLowerCase()
    });
    const countUserEmail = await this.userService.checkExistedEmailorUsername({ email: data.email });
    if (countPerformerEmail || countUserEmail) {
      throw new EmailExistedException();
    }

    data.username = data.username ? data.username.trim().toLowerCase() : defaultUserName;
    data.email = data.email.toLowerCase();
    if (data.dateOfBirth) {
      data.dateOfBirth = new Date(data.dateOfBirth);
    }
    if (!data.name) {
      data.name = data.firstName && data.lastName ? [data.firstName, data.lastName].join(' ') : data.username;
    }

    if (data.education || data.sport) {
      const school = await this.findSchoolById(data.education);
      const sport = await this.findSportBySlug(data.sport);
      data.searchField = `${sport?.sport || ''} ${school?.displayName || ''}`;
    }

    data.commissionPercentage = SettingService.getValueByKey(SETTING_KEYS.PERFORMER_COMMISSION);
    data.isFreeSubscription = SettingService.getValueByKey(SETTING_KEYS.FREE_SUBSCRIPTION_ENABLED) || true;
    data.durationFreeSubscriptionDays = SettingService.getValueByKey(SETTING_KEYS.FREE_SUBSCRIPTION_DURATION) || 1;
    data.monthlyPrice = SettingService.getValueByKey(SETTING_KEYS.MONTHLY_SUBSCRIPTION_DEFAULT_PRICE) || 5;
    data.monthlySuperPrice = SettingService.getValueByKey(SETTING_KEYS.MONTHLY_SUPER_SUBSCRIPTION_DEFAULT_PRICE) || 20;
    data.yearlyPrice = SettingService.getValueByKey(SETTING_KEYS.YEARLY_SUBSCRIPTION_DEFAULT_PRICE) || 20;
    const performer = await this.performerModel.create(data);

    if (data.educationType === 'Other') {
      await this.otherSchoolModel.create({
        objectId: performer._id,
        objectType: 'performer',
        displayName: data.otherSchoolName,
        status: STATUS.APPROVED
      });
    }

    if (data.teamId) {
      await this.performerModel.updateOne(
        { _id: performer._id },
        { $addToSet: { teamIds: toObjectId(data.teamId) as any } }
      );
      await this.teamService.addRoster({
        teamId: data.teamId,
        rosterIds: [performer._id]
      });
    }

    // TODO - fire event?
    return new PerformerDto(performer);
  }

  public async bulkCreate(payloads: any[]): Promise<{ created: any[], errors: any[] }> {
    const created: any[] = [];
    const errors: any[] = [];

    const promises = payloads.map(async (payload, i) => {
      const { password, email } = payload;

      const dtoInstance = plainToInstance(PerformerCreatePayload, payload);
      const validationErrors = await validate(dtoInstance, { whitelist: true });

      if (validationErrors.length > 0) {
        let errorMessages = [];
        validationErrors.forEach((err) => {
          if (err.constraints) {
            errorMessages = errorMessages.concat(Object.values(err.constraints));
          }
        });

        return {
          hasError: true,
          error: {
            row: i + 1,
            email: email || '',
            reason: `Validation failed: ${errorMessages.join(', ')}`
          }
        };
      }

      try {
        // password should be created in auth module only
        delete payload.password;

        const performer = await this.create(payload);
        performer && await this.followService.autoFollow('performer', new UserDto(performer));

        if (password) {
          await this.authService.createAuthPassword(
            new AuthCreateDto({
              source: 'performer',
              sourceId: performer._id,
              type: 'password',
              key: performer.email,
              value: password
            })
          );
        }

        return {
          hasError: false,
          data: {
            key: i,
            name: performer.name,
            username: performer.username,
            email: performer.email,
            password
          }
        };
      } catch (e) {
        // Collect error for this specific row
        return {
          hasError: true,
          error: {
            row: i + 1,
            email,
            reason: e?.response?.message || e.message || 'Unknown error'
          }
        };
      }
    });

    const results = await Promise.allSettled(promises);
    results.forEach((result) => {
      if (result.status === 'fulfilled') {
        if (result.value.hasError) {
          errors.push(result.value.error);
        } else {
          created.push(result.value.data);
        }
      } else {
        errors.push({
          row: -1,
          email: '',
          reason: 'Unhandled exception in worker'
        });
      }
    });

    return { created, errors };
  }

  public async createNonUser(
    payload: NonUserCreatePayload
  ): Promise<PerformerDto> {
    const data = {
      ...payload,
      updatedAt: new Date(),
      createdAt: new Date()
    } as any;
    if (!data.name) {
      data.name = data.firstName && data.lastName ? [data.firstName, data.lastName].join(' ') : data.username;
    }
    const performer = await this.performerModel.create(data);
    return new PerformerDto(performer);
  }

  public async register(
    payload: PerformerRegisterPayload
  ): Promise<PerformerDto> {
    const data = deepTrim(omit({
      ...payload,
      status: PERFORMER_STATUSES.ACTIVE,
      updatedAt: new Date(),
      createdAt: new Date()
    }, ['balance', 'commissionPercentage'])) as any;
    if (data.inviteCode) {
      data.verifiedEmail = true;
      const existsPerformer = await this.checkAndUpdateInviteCode(data.inviteCode, data);
      if (existsPerformer) return existsPerformer;
      // skip verify when be invited
    }

    const countPerformerUsername = await this.performerModel.countDocuments({
      username: data.username.trim().toLowerCase()
    });
    const countUserUsername = await this.userService.checkExistedEmailorUsername({ username: data.username });
    if (countPerformerUsername || countUserUsername) {
      throw new UsernameExistedException();
    }

    const countPerformerEmail = await this.performerModel.countDocuments({
      email: data.email.toLowerCase()
    });
    const countUserEmail = await this.userService.checkExistedEmailorUsername({ email: data.email });
    if (countPerformerEmail || countUserEmail) {
      const existsPerformer = await this.performerModel.findOne({ email: data.email.toLowerCase(), isVirtualPerformer: true });
      if (existsPerformer) {
        let referral = null;
        let team = null;
        if (data.inviteCode) {
          referral = await this.referralModel.findOne({ code: data.inviteCode });
          team = await this.teamService.findById(referral?.teamId);
        }
        await Promise.all([
          this.updatePerformer(existsPerformer, data),
          this.notifyAdmin(existsPerformer, { team })
        ]);
        return new PerformerDto(existsPerformer);
      }
      throw new EmailExistedException();
    }

    data.username = data.username ? data.username.trim().toLowerCase() : defaultUserName;
    data.email = data.email.toLowerCase();
    if (!data.name) {
      data.name = data.firstName && data.lastName ? [data.firstName, data.lastName].join(' ') : data.username;
    }
    if (data.dateOfBirth) {
      data.dateOfBirth = new Date(data.dateOfBirth);
    }

    if (data.tiktok) {
      data.tiktok = data.tiktok.charAt(0) === '@' ? data.tiktok : `@${data.tiktok}`;
    }

    let school = null;
    if (data.education || data.sport) {
      school = await this.findSchoolById(data.education);
      const sport = await this.findSportBySlug(data.sport);
      data.searchField = `${sport?.sport || ''} ${school?.displayName || ''}`;
    }
    data.commissionPercentage = SettingService.getValueByKey(SETTING_KEYS.PERFORMER_COMMISSION);
    data.isFreeSubscription = SettingService.getValueByKey(SETTING_KEYS.FREE_SUBSCRIPTION_ENABLED) || true;
    data.durationFreeSubscriptionDays = SettingService.getValueByKey(SETTING_KEYS.FREE_SUBSCRIPTION_DURATION) || 1;
    data.monthlyPrice = SettingService.getValueByKey(SETTING_KEYS.MONTHLY_SUBSCRIPTION_DEFAULT_PRICE) || 5;
    data.monthlySuperPrice = SettingService.getValueByKey(SETTING_KEYS.MONTHLY_SUPER_SUBSCRIPTION_DEFAULT_PRICE) || 20;
    data.yearlyPrice = SettingService.getValueByKey(SETTING_KEYS.YEARLY_SUBSCRIPTION_DEFAULT_PRICE) || 20;
    // maybe update later
    if (payload.verifiedBy && ['zac', 'scott', 'ryan', 'dan'].includes(payload.verifiedBy)) {
      data.verifiedEmail = true;
      data.verifiedDocument = true;
      data.verifiedAccount = true;
      data.verifiedBy = payload.verifiedBy;
    } else {
      delete data.verifiedBy;
    }
    const performer = await this.performerModel.create(data);

    if (data.educationType === 'Other') {
      await this.otherSchoolModel.create({
        objectId: performer._id,
        objectType: 'performer',
        displayName: data.otherSchoolName
      });
    }

    let team = null;
    if (data.inviteCode) {
      const referral = await this.referralModel.findOne({ code: data.inviteCode });
      team = await this.teamService.findById(referral?.teamId);
    }
    await this.notifyAdmin(performer, { team });

    await this.queueEventService.publish(
      ATHLETE_SIGNUP_CHANNEL,
      {
        channel: ATHLETE_SIGNUP_CHANNEL,
        eventName: EVENT.CREATED,
        data: {
          ...new PerformerDto(performer)
        }
      }
    );

    // TODO - fire event?
    return new PerformerDto(performer);
  }

  public async adminUpdate(
    id: string,
    payload: PerformerUpdatePayload
  ): Promise<any> {
    const performer = await this.performerModel.findById(id);
    if (!performer) {
      throw new EntityNotFoundException();
    }

    const data = deepTrim({ ...payload }) as any;
    if (!data.name) {
      data.name = data.firstName && data.lastName ? [data.firstName, data.lastName].join(' ') : data.username;
    }
    // check duplicated email
    if (data.email) {
      data.email = data.email.toLowerCase();
      if (data.email !== performer.email) {
        const [emailCheck, countUserEmail] = await Promise.all([
          this.performerModel.countDocuments({
            email: data.email,
            _id: { $ne: performer._id }
          }),
          this.userService.checkExistedEmailorUsername({ email: data.email })
        ]);
        if (emailCheck || countUserEmail) {
          throw new EmailExistedException();
        }
      }
    }
    // check duplicated username

    if (data.username) {
      data.username = data.username.trim().toLowerCase();
      if (data.username !== performer.username) {
        const [usernameCheck, countUserUsername] = await Promise.all([
          this.performerModel.countDocuments({
            username: data.username,
            _id: { $ne: performer._id }
          }),
          this.userService.checkExistedEmailorUsername({ username: data.username })
        ]);
        if (usernameCheck || countUserUsername) {
          throw new UsernameExistedException();
        }
      }
    }
    if (data.dateOfBirth) {
      data.dateOfBirth = new Date(data.dateOfBirth);
    }

    if (data.education || data.sport) {
      const school = await this.findSchoolById(data.education);
      const sport = await this.findSportBySlug(data.sport);
      data.searchField = `${sport?.sport || ''} ${school?.displayName || ''}`;
    }

    await this.performerModel.updateOne({ _id: id }, data);
    if (data.educationType === 'Other') {
      const otherSchool = await this.otherSchoolModel.findOne({ objectId: id });
      if (otherSchool) {
        if (otherSchool.displayName !== data.otherSchoolName) {
          otherSchool.displayName = data.otherSchoolName;
          otherSchool.updatedAt = new Date();
          await otherSchool.save();
        }
      } else {
        await this.otherSchoolModel.create({
          objectId: performer._id,
          objectType: 'performer',
          displayName: data.otherSchoolName,
          status: STATUS.APPROVED
        });
      }
    }

    const newPerformer = await this.performerModel.findById(performer._id);
    const oldVerifiedDocument = performer.verifiedDocument;
    // fire event that updated performer status
    if (oldVerifiedDocument !== newPerformer.verifiedDocument && newPerformer.verifiedDocument) {
      await this.queueEventService.publish(
        PERFORMER_UPDATE_STATUS_CHANNEL,
        {
          channel: PERFORMER_UPDATE_STATUS_CHANNEL,
          eventName: EVENT.UPDATED,
          data: {
            ...new PerformerDto(newPerformer),
            oldVerifiedDocument
          }
        }
      );
    }
    if (newPerformer.email && performer.email !== newPerformer.email) {
      await this.authService.sendVerificationEmail(newPerformer);
      await this.authService.updateKey({
        source: 'performer',
        sourceId: newPerformer._id,
        key: newPerformer.email
      });
    }
    return new PerformerDto(newPerformer).toResponse(true);
  }

  public async updateNonUser(
    id: string,
    payload: NonUserCreatePayload
  ): Promise<any> {
    const performer = await this.performerModel.findById(id);
    if (!performer) {
      throw new EntityNotFoundException();
    }
    const data = { ...payload } as any;
    if (!data.name) {
      data.name = data.firstName && data.lastName ? [data.firstName, data.lastName].join(' ') : data.username;
    }
    if (data.dateOfBirth) {
      data.dateOfBirth = new Date(data.dateOfBirth);
    }
    await this.performerModel.updateOne({ _id: id }, data);
    const newPerformer = await this.performerModel.findById(performer._id);
    return new PerformerDto(newPerformer).toResponse(true);
  }

  public async selfUpdate(
    id: string,
    payload: SelfUpdatePayload
  ): Promise<boolean> {
    const performer = await this.performerModel.findById(id);
    if (!performer) {
      throw new EntityNotFoundException();
    }

    const data = deepTrim(omit(payload, ['balance', 'commissionPercentage'])) as any;
    if (!data.name) {
      data.name = data.firstName && data.lastName ? [data.firstName, data.lastName].join(' ') : data.username;
    }
    // check duplicated email

    if (data.email) {
      data.email = data.email.toLowerCase();
      if (data.email !== performer.email) {
        const [emailCheck, countUserEmail] = await Promise.all([
          this.performerModel.countDocuments({
            email: data.email,
            _id: { $ne: performer._id }
          }),
          this.userService.checkExistedEmailorUsername({ email: data.email })
        ]);
        if (emailCheck || countUserEmail) {
          throw new EmailExistedException();
        }
        data.verifiedEmail = false;
      }
    }
    // check duplicated username

    if (data.username) {
      data.username = data.username.trim().toLowerCase();
      if (data.username !== performer.username) {
        const [usernameCheck, countUserUsername] = await Promise.all([
          this.performerModel.countDocuments({
            username: data.username,
            _id: { $ne: performer._id }
          }),
          this.userService.checkExistedEmailorUsername({ username: data.username })
        ]);
        if (usernameCheck || countUserUsername) {
          throw new UsernameExistedException();
        }
      }
    }
    if (data.dateOfBirth) {
      data.dateOfBirth = new Date(data.dateOfBirth);
    }
    if (data.tiktok) {
      data.tiktok = data.tiktok.charAt(0) === '@' ? data.tiktok : `@${data.tiktok}`;
    }

    if (data.education || data.sport) {
      const school = await this.findSchoolById(data.education);
      const sport = await this.findSportBySlug(data.sport);
      data.searchField = `${sport?.sport || ''} ${school?.displayName || ''}`;
    }
    if (data.educationType === 'Other') {
      const otherSchool = await this.otherSchoolModel.findOne({ objectId: performer._id });
      if (!otherSchool) {
        await this.otherSchoolModel.create({
          objectId: performer._id,
          objectType: 'performer',
          displayName: data.otherSchoolName
        });
      }
    }
    await this.performerModel.updateOne({ _id: id }, data);
    const newPerformer = await this.performerModel.findById(id);
    if (newPerformer.email && performer.email !== newPerformer.email) {
      await this.authService.sendVerificationEmail(newPerformer);
      await this.authService.updateKey({
        source: 'performer',
        sourceId: newPerformer._id,
        key: newPerformer.email
      });
    }
    return true;
  }

  public async socialCreate(payload: PerformerRegisterPayload): Promise<PerformerModel> {
    const data = omit({
      ...payload,
      updatedAt: new Date(),
      createdAt: new Date()
    }, ['balance', 'commissionPercentage']) as any;
    if (data.username) {
      const [countPerformerUsername, countUserUsername] = await Promise.all([
        this.checkExistedEmailorUsername({ username: data.username }),
        this.userService.checkExistedEmailorUsername({ username: data.username })
      ]);
      if (countPerformerUsername || countUserUsername) {
        data.username = `creator-${new Date().getTime()}`;
      }
    }
    if (!data.name) {
      data.name = data.username;
    }
    return this.performerModel.create(data);
  }

  public async updateDocument(performerId: string | Types.ObjectId, file: FileDto, type: string) {
    const performer = await this.performerModel.findById(performerId);
    if (!performer) throw new EntityNotFoundException();
    const data = type === 'idVerificationId' ? {
      idVerificationId: file._id
    } : {
      documentVerificationId: file._id
    };
    await this.performerModel.updateOne(
      { _id: performerId },
      data
    );
    await this.fileService.addRef(file._id, {
      itemId: toObjectId(performerId),
      itemType: REF_TYPE.PERFORMER
    });
    if (type === 'idVerificationId' && performer.idVerificationId && `${performer.idVerificationId}` !== `${file._id}`) {
      await this.fileService.remove(performer.idVerificationId);
    }
    if (type === 'documentVerificationId' && performer.documentVerificationId && `${performer.documentVerificationId}` !== `${file._id}`) {
      await this.fileService.remove(performer.documentVerificationId);
    }
    return file;
  }

  public async updateAvatar(performerId: string | Types.ObjectId, file: FileDto) {
    const performer = await this.performerModel.findById(performerId);
    if (!performer) throw new EntityNotFoundException();
    await this.performerModel.updateOne(
      { _id: performerId },
      {
        avatarId: file._id,
        avatarPath: file.path
      }
    );
    await this.fileService.addRef(file._id, {
      itemId: toObjectId(performerId),
      itemType: REF_TYPE.PERFORMER
    });

    if (performer.avatarId && `${performer.avatarId}` !== `${file._id}`) {
      await this.fileService.remove(performer.avatarId);
    }
    return file;
  }

  public async updateCover(performerId: string | Types.ObjectId, file: FileDto) {
    const performer = await this.performerModel.findById(performerId);
    if (!performer) throw new EntityNotFoundException();
    await this.performerModel.updateOne(
      { _id: performerId },
      {
        coverId: file._id,
        coverPath: file.path
      }
    );
    await this.fileService.addRef(file._id, {
      itemId: toObjectId(performerId),
      itemType: REF_TYPE.PERFORMER
    });
    if (performer.coverId && `${performer.coverId}` !== `${file._id}`) {
      await this.fileService.remove(performer.coverId);
    }
    return file;
  }

  public async updateWelcomeVideo(performerId: string | Types.ObjectId, file: FileDto) {
    const performer = await this.performerModel.findById(performerId);
    if (!performer) throw new EntityNotFoundException();
    await this.performerModel.updateOne(
      { _id: performerId },
      {
        welcomeVideoId: file._id,
        welcomeVideoPath: file.path
      }
    );

    await this.fileService.addRef(file._id, {
      itemId: toObjectId(performerId),
      itemType: REF_TYPE.PERFORMER
    });

    if (performer.welcomeVideoId && `${performer.welcomeVideoId}` !== `${file._id}`) {
      await this.fileService.remove(performer.welcomeVideoId);
    }
    await this.fileService.queueProcessVideo(file._id, {
      publishChannel: 'CONVERT_WELCOME_VIDEO_CHANNEL',
      meta: {
        performerId
      }
    });
    return file;
  }

  public async getBankInfo(performerId) {
    const data = await this.bankingSettingModel.findOne({
      performerId
    });
    return data;
  }

  public async increaseViewStats(id: string | Types.ObjectId) {
    await this.performerModel.updateOne(
      { _id: id },
      {
        $inc: { 'stats.views': 1 }
      }
    );
  }

  public async updateLastStreamingTime(
    id: string | Types.ObjectId,
    streamTime: number
  ) {
    await this.performerModel.updateOne(
      { _id: id },
      {
        $inc: { 'stats.totalStreamTime': streamTime },
        lastStreamingTime: new Date(),
        live: 0,
        streamingStatus: 'offline'
      }
    );
  }

  public async updateStats(
    id: string | Types.ObjectId,
    payload: Record<string, number>
  ) {
    await this.performerModel.updateOne({ _id: id }, { $inc: payload });
  }

  public async goLive(id: string | Types.ObjectId) {
    await this.performerModel.updateOne({ _id: id }, { $set: { live: 1 } });
  }

  public async setStreamingStatus(id: string | Types.ObjectId, streamingStatus: string) {
    await this.performerModel.updateOne({ _id: id }, { $set: { streamingStatus } });
  }

  public async updatePaymentGateway(payload: PaymentGatewaySettingPayload) {
    let item = await this.paymentGatewaySettingModel.findOne({
      key: payload.key,
      performerId: payload.performerId
    });
    if (!item) {
      // eslint-disable-next-line new-cap
      item = new this.paymentGatewaySettingModel();
    }
    item.key = payload.key;
    item.performerId = payload.performerId as any;
    item.status = 'active';
    item.value = payload.value;
    return item.save();
  }

  public async getPaymentSetting(
    performerId: string | Types.ObjectId,
    service = 'ccbill'
  ) {
    return this.paymentGatewaySettingModel.findOne({
      key: service,
      performerId
    });
  }

  public async updateSubscriptionStat(performerId: string | Types.ObjectId, num = 1) {
    const performer = await this.performerModel.findById(performerId);
    if (!performer) return;
    const minimumVerificationNumber = await this.settingService.getKeyValue(SETTING_KEYS.PERFORMER_VERIFY_NUMBER) || 5;
    const verifiedAccount = num === 1 ? performer.stats.subscribers >= (minimumVerificationNumber - 1) : (performer.stats.subscribers - 1) < minimumVerificationNumber;
    await this.performerModel.updateOne(
      { _id: performerId },
      {
        $inc: { 'stats.subscribers': num },
        verifiedAccount
      }
    );
  }

  public async updateTeamSubscriptionStat(teamId: string | Types.ObjectId, num = 1) {
    const team = await this.teamService.findById(teamId);
    if (!team) return;
    await this.teamService.updateOne(
      { _id: teamId },
      {
        $inc: { 'stats.subscribers': num }
      }
    );
  }

  public async updateLikeStat(performerId: string | Types.ObjectId, num = 1) {
    await this.performerModel.updateOne(
      { _id: performerId },
      {
        $inc: { 'stats.likes': num }
      }
    );
  }

  public async updateCommissionSetting(
    performerId: string,
    payload: CommissionSettingPayload
  ) {
    await this.performerModel.updateOne({ _id: performerId }, {
      commissionPercentage: payload.commissionPercentage
    });
  }

  public async updateBankingSetting(
    performerId: string,
    payload: BankingSettingPayload,
    user: UserDto
  ) {
    const performer = await this.performerModel.findById(performerId);
    if (!performer) throw new EntityNotFoundException();
    if (user?.roles && !user?.roles.includes('admin') && `${user._id}` !== `${performerId}`) {
      throw new HttpException('Permission denied', 403);
    }
    let item = await this.bankingSettingModel.findOne({
      performerId
    });
    if (!item) {
      // eslint-disable-next-line new-cap
      item = new this.bankingSettingModel(payload);
    }
    item.performerId = performerId as any;
    item.firstName = payload.firstName;
    item.lastName = payload.lastName;
    item.SSN = payload.SSN;
    item.bankName = payload.bankName;
    item.bankAccount = payload.bankAccount;
    item.bankRouting = payload.bankRouting;
    item.bankSwiftCode = payload.bankSwiftCode;
    item.address = payload.address;
    item.city = payload.city;
    item.state = payload.state;
    item.country = payload.country;
    return item.save();
  }

  public async updateVerificationStatus(
    userId: string | Types.ObjectId
  ): Promise<any> {
    return this.performerModel.updateOne(
      {
        _id: userId
      },
      { status: STATUS.ACTIVE, verifiedEmail: true }
    );
  }

  public async updateEmailVerificationStatus(
    userId: string | Types.ObjectId,
    verifiedEmail = true
  ): Promise<any> {
    return this.performerModel.updateOne(
      {
        _id: userId
      },
      { verifiedEmail }
    );
  }

  public async updatePerformerBalance(performerId: string | Types.ObjectId, tokens: number) {
    await this.performerModel.updateOne({ _id: performerId }, { $inc: { balance: tokens } });
  }

  public async updatePerformerCategory(categoryId: Types.ObjectId) {
    await this.performerModel.updateMany({
      categoryIds: { $in: categoryId }
    }, {
      $pull: { categoryIds: categoryId }
    });
  }

  public async checkAuthDocument(req: any, user: UserDto) {
    const { query } = req;
    if (user.roles && user.roles.indexOf('admin') > -1) {
      return true;
    }
    if (query.performerId === `${user._id}`) return true;
    throw new ForbiddenException();
  }

  public async getSportsList(req: any): Promise<any> {
    const query = {} as any;
    if (req.gender) {
      query.is_men = req.gender === 'men';
      query.is_women = req.gender === 'women';
      query.is_nongendered = req.gender === 'nongendered';
    }
    if (req.sport) {
      query.sport = { $regex: req.sport, $options: 'i' };
    }
    let sort = {
      sport: 1
    } as any;
    if (req.sort && req.sortBy) {
      sort = {
        [req.sortBy]: req.sort
      };
    }
    const [data, total] = await Promise.all([
      this.sportModel
        .find(query)
        .lean()
        .sort(sort)
        .limit(req.limit)
        .skip(req.offset),
      this.sportModel.countDocuments(query)
    ]);
    return {
      data: data.map((item) => item),
      total
    };
  }

  public async schoolSearch(req: SearchRequest): Promise<any> {
    const query = {} as any;
    let sort = {
      displayName: 1
    } as any;
    if (req.q) {
      const regexp = new RegExp(
        req.q.toLowerCase().replace(/[^a-zA-Z0-9\s]/g, ''),
        'i'
      );
      const searchValue = { $regex: regexp };
      query.$or = [
        { displayName: searchValue }
      ];
    }
    if (req.sort && req.sortBy) {
      sort = {
        [req.sortBy]: req.sort
      };
    }
    const [data, total] = await Promise.all([
      this.schoolModel
        .find(query)
        .lean()
        .sort(sort)
        .limit(req.limit)
        .skip(req.offset),
      this.schoolModel.countDocuments(query)
    ]);
    return {
      data: data.map((item) => item),
      total
    };
  }

  public async findSchoolsByIds(ids: string[]): Promise<any> {
    const school = await this.schoolModel.find({ id: { $in: ids } });
    return school;
  }

  public async findSportsBySlugs(slugs: string[]): Promise<any> {
    const sport = await this.sportModel.find({ slug: { $in: slugs } });
    return sport;
  }

  public async findSchoolById(id: string): Promise<any> {
    const school = await this.schoolModel.findOne({ id });
    return school;
  }

  public async checkIsHighSchool(name: string): Promise<boolean> {
    const exists = await this.schoolModel.exists({
      id: name
    });
    return !!exists;
  }

  public async checkIsSport(sport: string): Promise<boolean> {
    const exists = await this.sportModel.exists({
      slug: sport
    });
    return !!exists;
  }

  public async checkIsCollege(name: string): Promise<boolean> {
    const exists = await this.schoolModel.exists({
      id: name
    });
    return !!exists;
  }

  public async checkIsState(name: string): Promise<boolean> {
    const exists = await this.schoolModel.exists({
      id: name
    });
    return !!exists;
  }

  public async adminSearchSchools(req: SearchRequest): Promise<PageableData<any>> {
    const query = {} as any;
    if (req.q) {
      query.$or = [
        { displayName: { $regex: req.q } },
        { fullName: { $regex: req.q } },
        { abbreviation: req.q }
      ];
    }
    let sort = {};
    if (req.sort && req.sortBy) {
      sort = {
        [req.sortBy]: req.sort
      };
    }
    const [data, total] = await Promise.all([
      this.schoolModel
        .find(query)
        .sort(sort)
        .limit(req.limit)
        .skip(req.offset),
      this.schoolModel.countDocuments(query)
    ]);

    return {
      data,
      total
    };
  }

  public async createSchool(payload: SchoolCreatePayload) {
    const id = payload.displayName.replace(/\s+/g, '').toLowerCase();
    const school = await this.schoolModel.create({ ...payload, id });
    return school;
  }

  public async findSportBySlug(slug: string): Promise<any> {
    const sport = await this.sportModel.findOne({ slug });
    return sport;
  }

  private async generateReferralCode(length = 6): Promise<string> {
    let code;
    let isUnique = false;

    while (!isUnique) {
      code = randomString(length);
      // Check if code already exists
      // eslint-disable-next-line no-await-in-loop
      const existing = await this.referralModel.findOne({ code });
      if (!existing) {
        isUnique = true;
        break;
      }
    }
    return code;
  }

  public async sendInviteJoinTeamEmailToNewPerformer(performerId: string | Types.ObjectId, teamId: string, managerId: string | Types.ObjectId, options: any) {
    const [performer, manager, team] = await Promise.all([
      this.performerModel.findById(performerId),
      this.performerModel.findById(managerId),
      this.teamService.findById(teamId)
    ]);
    if (!performer) throw new Error('Performer not found');
    if (!team) throw new Error('Team not found');

    // Generate unique referral code
    const referralCode = await this.generateReferralCode(6);
    if (!referralCode) throw new Error('Failed to generate referral code');

    // Create referral record with the generated code
    const referral = await this.referralModel.create({
      userId: performerId,
      teamId,
      code: referralCode,
      sponsorId: managerId,
      status: 'pending',
      sourceType: 'team'
    });

    if (!referral) throw new Error('Failed to create referral record');
    const inviteLink = `${process.env.DOMAIN}/auth/athlete-register?invite=${referral.code}`;
    // send only to performers with US phone numbers
    if (options.textToUser && performer?.country === 'US' && performer?.phone) {
      try {
        const body = `Hi ${performer?.name || performer?.username},
      You have an invitation from ${team?.name || team?.slug}. To create your athlete account and join your team, please click the link below:
      ${inviteLink}`;
        await this.twilioService.sendTwilioSms(body, performer.phone);
      } catch (err) { /* empty */ }
    }
    if (options.emailToUser) {
      await this.mailService.send({
        subject: 'Welcome - Create Your Account And Join Us Today',
        to: performer.email,
        senderName: manager?.name || manager.username || 'Team\'s Manager',
        data: {
          performerName: performer?.name || performer?.username,
          teamName: team?.name || team?.slug,
          schoolName: team?.schoolName || team?.education || performer?.schoolName || performer?.education,
          sport: startCase(team?.sport) || startCase(performer?.sport),
          referralCode: referral.code,
          type: 'invite-new-user',
          inviteLink,
          emailType: 'add-roster',
          teamId: team._id
        },
        template: 'referral-code'
      });
    }
    return referral;
  }

  public async sendAcceptJoinTeamEmailToPerformer(performerId: string | Types.ObjectId, teamId: string, managerId: string | Types.ObjectId) {
    const [performer, manager, team] = await Promise.all([
      this.performerModel.findById(performerId),
      this.performerModel.findById(managerId),
      this.teamService.findById(teamId)
    ]);
    if (!performer) throw new Error('Performer not found');
    if (!team) throw new Error('Team not found');

    // Generate unique referral code
    const referralCode = await this.generateReferralCode(6);
    if (!referralCode) throw new Error('Failed to generate referral code');

    // Create referral record with the generated code
    const referral = await this.referralModel.create({
      userId: performerId,
      teamId,
      code: referralCode,
      sponsorId: managerId,
      type: 'invite-exists-user',
      status: 'pending',
      sourceType: 'team'
    });
    if (!referral) throw new Error('Failed to create referral record');

    const inviteLink = new URL(`team/accept-join-email/success?invite=${referral.code}`, getConfig('app').baseUrl).href;
    // send only to performers with US phone numbers
    if (performer?.country === 'US' && performer?.phone) {
      const body = `Hi ${performer?.name || performer?.username},
      ${team?.name || team?.slug} has invited you to join their team. Click the link below to accept the invitation and join the team:
      ${inviteLink}
      If you were not expecting this invitation, you can ignore this message.
      Best regards,
      ${team?.name || team?.slug}`;
      try {
        await this.twilioService.sendTwilioSms(body, performer.phone);
      } catch (err) { /* empty */ }
    }
    await this.mailService.send({
      subject: 'Invitation to Join the Team',
      to: performer.email,
      senderName: manager?.name || manager.username || 'Team\'s Manager',
      data: {
        performerName: performer?.name || performer?.username,
        managerName: manager?.name || manager.username || 'Team\'s Manager',
        teamName: team?.name || team?.slug,
        referralCode: referral.code,
        inviteLink,
        emailType: 'add-roster',
        teamId: team._id
      },
      template: 'invite-join-team'
    });
    return referral;
  }

  public async sendAcceptJoinTeamEmailToParent(performerId: string | Types.ObjectId, teamId: string, managerId: string | Types.ObjectId) {
    const [performer, manager, team] = await Promise.all([
      this.performerModel.findById(performerId),
      this.performerModel.findById(managerId),
      this.teamService.findById(teamId)
    ]);
    if (!performer) throw new Error('Performer not found');
    if (!team) throw new Error('Team not found');

    await this.mailService.send({
      subject: `Accept Invitation for ${performer?.name || performer?.username} to Join ${team?.name}`,
      to: [performer.parent1Email, performer.parent2Email],
      senderName: manager?.name || manager.username || 'Team\'s Manager',
      data: {
        coachName: manager?.name || manager.username || 'Team\'s Manager',
        teamName: team?.name || team?.slug
      },
      template: 'parent-invite-join-team'
    });
  }

  public async getPerformerInfoByReferralCode(referralCode: string) {
    const referral = await this.referralModel.findOne({ code: referralCode });
    if (!referral || referral.status === 'completed') {
      throw new Error('Referral code not found');
    }
    const [performer, team] = await Promise.all([
      this.performerModel.findById(referral.userId),
      this.teamService.findById(referral.teamId)
    ]);

    if (!performer) {
      throw new Error('Performer not found');
    }
    if (!team) {
      throw new Error('Team not found');
    }
    const [schoolInfo, sportInfo] = await Promise.all([
      this.findSchoolById(performer.education),
      this.findSportBySlug(performer.sport)
    ]);

    referral.status = 'opened';
    referral.save();
    const performerDto = new PerformerDto(performer);
    performerDto.educationInfo = schoolInfo;
    performerDto.sport = sportInfo;
    const otherSchool = await this.otherSchoolModel.findOne({ objectType: 'performer', objectId: performer._id });
    if (otherSchool) {
      performerDto.otherSchool = otherSchool;
    }
    return performerDto;
  }

  public async checkAndUpdateInviteCode(inviteCode: string, data: any): Promise<PerformerDto> {
    const referral = await this.referralModel.findOne({ code: inviteCode });
    if (!referral || referral.status === 'completed') {
      throw new BadRequestException('Invalid or already used referral code');
    }
    const performer = await this.performerModel.findOne({ _id: referral.userId });
    if (!performer) {
      throw new BadRequestException('Invalid user');
    }
    await this.updatePerformer(performer, data, referral.teamId);
    await this.referralModel.updateOne({ _id: referral._id }, { $set: { status: 'completed' } });
    const team = await this.teamService.findById(referral.teamId);
    await this.notifyAdmin(performer, { team });
    return new PerformerDto(performer);
  }

  private async updatePerformer(performer, data: any, teamId?: string | Types.ObjectId): Promise<void> {
    const [
      commissionPercentage,
      isFreeSubscription,
      durationFreeSubscriptionDays,
      monthlyPrice,
      monthlySuperPrice,
      yearlyPrice
    ] = await Promise.all([
      SettingService.getValueByKey(SETTING_KEYS.PERFORMER_COMMISSION),
      SettingService.getValueByKey(SETTING_KEYS.FREE_SUBSCRIPTION_ENABLED),
      SettingService.getValueByKey(SETTING_KEYS.FREE_SUBSCRIPTION_DURATION),
      SettingService.getValueByKey(SETTING_KEYS.MONTHLY_SUBSCRIPTION_DEFAULT_PRICE),
      SettingService.getValueByKey(SETTING_KEYS.MONTHLY_SUPER_SUBSCRIPTION_DEFAULT_PRICE),
      SettingService.getValueByKey(SETTING_KEYS.YEARLY_SUBSCRIPTION_DEFAULT_PRICE)
    ]);
    const school = data.education ? await this.findSchoolById(data.education) : null;
    const sport = data.sport ? await this.findSportBySlug(data.sport) : null;
    const updateFields = {
      ...data,
      dateOfBirth: data.dateOfBirth ? new Date(data.dateOfBirth) : performer.dateOfBirth,
      tiktok: data.tiktok && !data.tiktok.startsWith('@') ? `@${data.tiktok}` : data.tiktok,
      searchField: [sport?.sport, school?.displayName].filter(Boolean).join(' '),
      commissionPercentage: commissionPercentage ?? performer.commissionPercentage,
      isFreeSubscription: isFreeSubscription ?? true,
      durationFreeSubscriptionDays: durationFreeSubscriptionDays ?? 1,
      monthlyPrice: monthlyPrice ?? 5,
      monthlySuperPrice: monthlySuperPrice ?? 20,
      yearlyPrice: yearlyPrice ?? 20,
      isVirtualPerformer: false,
      isViaTeam: true
    };
    if (teamId) {
      const team = await this.teamService.findById(teamId);
      const isStaff = team?.owners?.some((ownerId) => ownerId.toString() === performer._id.toString());
      if (isStaff) {
        // Staff: already in owners, just remove from virtualMemberIds (don't add to memberIds)
        // Also add to teamManageIds if not already there
        const existingTeamManageIds = (performer.teamManageIds || []).map((id) => id.toString());
        if (!existingTeamManageIds.includes(teamId.toString())) {
          updateFields.teamManageIds = [...(performer.teamManageIds || []), teamId];
        }
        await this.teamService.updateOne(
          { _id: teamId },
          { $pull: { virtualMemberIds: performer._id } }
        );
      } else {
        // Roster: add to memberIds and teamIds
        updateFields.teamIds = [...(performer.teamIds || []), teamId];
        await this.teamService.updateOne(
          { _id: teamId },
          { $addToSet: { memberIds: performer._id }, $pull: { virtualMemberIds: performer._id } }
        );
      }
    } else {
      // If the performer registers without a team invitation, remove from virtualMemberIds.
      await this.teamService.updateMany({}, { $pull: { virtualMemberIds: performer._id } });
    }
    merge(performer, updateFields);
    await performer.save();
  }

  private async notifyAdmin(performer: any, option?: any): Promise<void> {
    const adminEmail = await SettingService.getValueByKey(SETTING_KEYS.ADMIN_EMAIL);
    if (adminEmail) {
      let ownerStringIds = [];
      const team = option?.team;
      if (team) {
        ownerStringIds = option.team?.owners?.map((o) => o.toString());
      }

      const school = await this.findSchoolById(performer?.education) || null;
      const otherSchool = await this.otherSchoolModel.findOne({ objectType: 'performer', objectId: toObjectId(performer._id) }) || null;

      let performerType = 'Athlete';
      const checkIsCoach = await this.teamService.checkIsCoach(performer._id);
      if (checkIsCoach) {
        performerType = 'Coach';
      } else if (ownerStringIds.includes(performer._id.toString())) {
        performerType = 'Manager';
      }

      await this.mailService.send({
        subject: `New ${performerType} sign up`,
        to: adminEmail,
        data: { performerName: performer?.name || performer.username, schoolName: performer?.schoolName || school?.displayName || otherSchool?.displayName || null },
        template: 'new-performer-notify-admin'
      });
    }
  }

  public async getReferralByCode(code: string) {
    const referral = await this.referralModel.findOne({ code }).lean();
    return referral;
  }
}
