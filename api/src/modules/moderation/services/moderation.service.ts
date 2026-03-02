import {
  ForbiddenException, forwardRef, Inject, Injectable, NotFoundException,
  OnModuleInit
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { uniq } from 'lodash';
import { Model, Types } from 'mongoose';
import { PageableData } from 'src/kernel';
import { toObjectId } from 'src/kernel/helpers/string.helper';
import { FeedService } from 'src/modules/feed/services';
import { FileDto } from 'src/modules/file';
import { FileService } from 'src/modules/file/services';
import { MailerService } from 'src/modules/mailer';
import { ModerationDto } from 'src/modules/moderation/dtos/moderation.dto';
import { ModerationSearchRequest, UpdateModerationPayload } from 'src/modules/moderation/payloads/moderation.payload';
import { Moderation } from 'src/modules/moderation/schemas/moderation.schema';
import { SightengineService } from 'src/modules/moderation/services/sightengine.service';
import { PerformerDto } from 'src/modules/performer/dtos';
import { PerformerService } from 'src/modules/performer/services';
import { SettingService } from 'src/modules/settings';
import { TeamDto } from 'src/modules/team/dtos';
import { TeamService } from 'src/modules/team/services';
import { UserDto } from 'src/modules/user/dtos';
import { UserService } from 'src/modules/user/services';

@Injectable()
export class ModerationService implements OnModuleInit {
  constructor(
    @InjectModel(Moderation.name) private moderationModel: Model<Moderation>,
    @Inject(forwardRef(() => TeamService))
    private readonly teamService: TeamService,
    @Inject(forwardRef(() => SightengineService))
    private readonly sightengineService: SightengineService,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    private readonly fileService: FileService,
    @Inject(forwardRef(() => FeedService))
    private readonly feedService: FeedService,
    private readonly mailService: MailerService
  ) { }

  static notModeratedCache = [];

  onModuleInit() {
    this.syncCache();
  }

  private async syncCache() {
    const resp = await this.moderationModel.find({ status: { $in: ['rejected', 'pending'] } })
      .sort({ objectId: 1 })
      .lean();
    ModerationService.notModeratedCache = resp;
  }

  public async getUnModerated(): Promise<ModerationDto[]> {
    if (ModerationService.notModeratedCache.length) {
      return ModerationService.notModeratedCache;
    }
    const resp = await this.moderationModel.find({ status: { $in: ['rejected', 'pending'] } })
      .sort({ objectId: 1 })
      .lean();
    ModerationService.notModeratedCache = resp;
    return resp;
  }

  public async getModerationText(text: string) {
    const autoCheckText = text ? await this.sightengineService.sightengineCheckText(text) : null;
    let status = 'pending';
    if (autoCheckText) {
      if (autoCheckText?.profanity?.matches?.length) {
        status = 'rejected';
      } else {
        status = 'approved';
      }
    }

    return {
      moderatorType: autoCheckText ? 'auto-moderator' : 'moderator',
      status,
      /*
       - save moderation of temporary text to metadata
       - to check moderation of file -> if file rejected status will be rejected, otherwise will get text status
      */
      textMetadata: autoCheckText ? { ...autoCheckText, status } : { status }
    };
  }

  public async create(payload: {
    objectId: Types.ObjectId,
    objectType: string,
    sourceId: Types.ObjectId,
  }, user: UserDto, text?: string, isHaveFile = false) {
    const { moderatorType, status, textMetadata } = await this.getModerationText(text);

    const data = {
      ...payload,
      moderatorType,
      status: isHaveFile ? 'pending' : status,
      metadata: {
        text: textMetadata,
        files: {}
      },
      createdAt: new Date(),
      updatedAt: new Date()
    } as any;

    const performer = await this.performerService.findById(payload.sourceId);
    const isModerateManually = performer ? !!(await this.teamService.findOne({
      _id: { $in: [...performer.teamIds, ...performer.teamManageIds] },
      manualModerationAllPosts: true
    })) : false;

    if (isModerateManually) {
      data.status = 'pending';
    }

    // If it was created by admin or staff, the status will always be "approved"
    const isAdmin = user?.roles?.some((r: string) => r === 'admin' || r === 'sub-admin');
    const relevantTeamIds = [...(performer?.teamIds || []), ...(performer?.teamManageIds || [])];
    const isStaff = relevantTeamIds.length
      ? await this.teamService.checkStaffExistInTeams(toObjectId(user._id), relevantTeamIds)
      : false;
    if (isAdmin || isStaff) {
      data.moderatorType = 'moderator';
      data.moderatorId = toObjectId(user._id);
      data.status = 'approved';
    }

    const res = await this.moderationModel.create(data);
    await this.syncCache();
    return new ModerationDto(res);
  }

  public async search(req: ModerationSearchRequest): Promise<PageableData<ModerationDto>> {
    const query = {} as any;

    if (req.status) {
      query.status = req.status;
    }

    if (req.type) {
      query.objectType = req.type;
    }

    let sort = {
      createdAt: -1
    } as any;

    if (req.sort && req.sortBy) {
      sort = {
        [req.sortBy]: req.sort
      };
    }

    const [data, total] = await Promise.all([
      this.moderationModel
        .find(query)
        .lean()
        .sort(sort)
        .limit(req.limit)
        .skip(req.offset),
      this.moderationModel.countDocuments(query)
    ]);

    const sourceIds = uniq(data.map((d) => d.sourceId));
    const moderatorIds = uniq(data.map((d) => d.moderatorId));
    const [sources, performerModerates, adminModerates] = await Promise.all([
      sourceIds.length ? this.performerService.findByIds(sourceIds) : [],
      moderatorIds.length ? this.performerService.findByIds(moderatorIds) : [],
      moderatorIds.length ? this.userService.findByIds(moderatorIds) : []
    ]);
    const moderations = data.map((v) => new ModerationDto(v));
    moderations.forEach((moderation: ModerationDto) => {
      const sourceInfo = sources.find((s) => s?._id?.toString() === moderation?.sourceId?.toString());
      // eslint-disable-next-line no-param-reassign
      moderation.sourceInfo = new PerformerDto(sourceInfo).toResponse(true, true);

      const performerModerate = performerModerates.find((p) => p?._id?.toString() === moderation?.moderatorId?.toString());
      // Get admin when admin moderation
      const adminModerate = adminModerates.find((u) => u?._id?.toString() === moderation?.moderatorId?.toString());

      const moderator = performerModerate ? new PerformerDto(performerModerate).toResponse(true, true) : new UserDto(adminModerate).toResponse(true);
      // eslint-disable-next-line no-param-reassign
      moderation.moderator = moderator;
    });

    return {
      data: moderations,
      total
    };
  }

  public async find(query?: any) {
    return this.moderationModel.find(query);
  }

  public async countDocuments(query?: any) {
    return this.moderationModel.countDocuments(query).lean();
  }

  public async findOne(query) {
    return this.moderationModel.findOne(query);
  }

  public async updateStatus(moderationId: string | Types.ObjectId, payload: UpdateModerationPayload, user: UserDto) {
    const moderation = await this.moderationModel.findOne({ _id: toObjectId(moderationId) }).lean();
    if (!moderation) throw new NotFoundException();

    await this.updateOne(
      { _id: moderation._id },
      {
        $set: {
          ...payload,
          moderatorId: user._id,
          moderatorType: 'moderator',
          updatedAt: Date.now()
        }
      }
    );

    const newModeration = await this.moderationModel.findOne({ _id: moderation._id }).lean();
    return {
      data: {
        ...new ModerationDto(newModeration),
        moderator: user
      }
    };
  }

  public async updateTeamFeedStatus(feedId: string | Types.ObjectId, payload: UpdateModerationPayload, user: UserDto) {
    const moderation = await this.moderationModel.findOne({ objectId: toObjectId(feedId) }).lean();
    if (!moderation) throw new NotFoundException();

    const team = await this.teamService.findOne({ owners: { $in: user._id } });
    if (!team) throw new ForbiddenException();

    const teamOwnerIds = team.owners.map((t) => t.toString());
    if (!teamOwnerIds.includes(user._id.toString())) throw new ForbiddenException();

    await this.updateOne(
      { _id: moderation._id },
      {
        $set: {
          ...payload,
          moderatorId: user._id,
          moderatorType: 'moderator',
          updatedAt: Date.now()
        }
      }
    );

    const newModeration = await this.moderationModel.findOne({ objectId: toObjectId(feedId) }).lean();
    return {
      data: {
        ...new ModerationDto(newModeration),
        moderator: user
      }
    };
  }

  public async updateTeamPostStatus(postId: string | Types.ObjectId, payload: UpdateModerationPayload, user: UserDto) {
    const moderation = await this.moderationModel.findOne({ objectId: toObjectId(postId) });
    if (!moderation) throw new NotFoundException();

    // Find the team that has the content creator as a member
    const team = await this.teamService.findOne({ memberIds: { $in: [moderation.sourceId] } });
    if (!team) throw new ForbiddenException();

    // Check if user is a coach (team owner)
    const isCoach = team.owners?.map((o) => o.toString()).includes(user._id.toString());

    // Check if user is the poster (content creator)
    const isPoster = moderation.sourceId?.toString() === user._id.toString();

    // Check if team allows poster to moderate (commentModerationAccess === 'coaches_and_poster')
    const canPosterModerate = team.commentModerationAccess === 'coaches_and_poster';

    // Allow access if user is coach OR (user is poster AND team allows poster moderation)
    if (!isCoach && !(isPoster && canPosterModerate)) {
      throw new ForbiddenException();
    }

    await this.updateOne(
      { _id: moderation._id },
      {
        $set: {
          ...payload,
          moderatorId: user._id,
          moderatorType: 'moderator',
          updatedAt: Date.now()
        }
      }
    );

    const newModeration = await this.moderationModel.findOne({ objectId: toObjectId(postId) });
    return {
      moderator: user,
      moderation: newModeration
    };
  }

  public async deleteOne(query: any) {
    await this.moderationModel.deleteOne(query);
    await this.syncCache();
    return true;
  }

  public async updateOne(query: any, payload: any, isSyncCache = true) {
    const resp = await this.moderationModel.updateOne(query, payload);
    isSyncCache && await this.syncCache();
    return resp;
  }

  public async autoModerationFiles(user: UserDto, fileIds: string[] | Types.ObjectId[], performer: PerformerDto, moderationId: string | Types.ObjectId) {
    let status = 'pending';
    let type = 'image';
    let errorMessage = '';

    await fileIds.reduce(async (cb, fileId) => {
      await cb;
      const file = await this.fileService.findById(fileId);
      const moderation = await this.findOne({ _id: moderationId });
      if (!file || !moderation) return;

      let fileCheck = null;
      if (file.moderation) {
        if (file.moderation.status !== 'success') {
          fileCheck = await this.sightengineService.sightengineCheckFile(file as FileDto, performer);
        } else {
          fileCheck = file.moderation;
        }
      } else {
        fileCheck = await this.sightengineService.sightengineCheckFile(file as FileDto, performer);
      }
      if (!fileCheck) return;

      if (file.mimeType.toLowerCase().includes('image')) {
        const isHaveRejected = moderation.metadata?.files?.find((f) => f?.summary?.action === 'reject');
        if (fileCheck?.summary?.action === 'reject' || !!isHaveRejected) {
          status = 'rejected';
        } else {
          // get text status
          status = moderation?.metadata?.text?.status as string || 'approved';
        }
      } else {
        type = 'video';
      }

      // If an error occurs, still approve the content and report the error to the admin
      if (fileCheck?.error) {
        status = 'approved';
        errorMessage = fileCheck.error.message;
      }

      // Delete the old object before saving the new object to avoid duplicate fileId
      await this.updateOne(
        { _id: moderation._id },
        { $pull: { 'metadata.files': { fileId: file._id } } },
        false
      );
      await Promise.all([
        this.updateOne(
          { _id: moderation._id },
          { $push: { 'metadata.files': { fileId: file._id, ...fileCheck } } },
          false
        ),
        this.fileService.updateOne(
          { _id: file._id },
          {
            $set: {
              moderation: fileCheck,
              updatedAt: Date.now()
            }
          }
        )
      ]);
    }, Promise.resolve());

    const isModerateManually = !!(await this.teamService.findOne({
      _id: { $in: [...performer.teamIds, ...performer.teamManageIds] },
      manualModerationAllPosts: true
    }));

    /*
      College and Other schools will be posted immediately if passes AI.
      High school will be posted after the coach approves.
    */
    const teams = await this.teamService.findByAthleteId(toObjectId(user._id));
    const isPostIfAIPassed = teams.length ? teams.some((t: TeamDto) => t.moderationMode === 'post_if_ai_passed') : true;

    if (isModerateManually || !isPostIfAIPassed) {
      status = 'pending';
    }
    // If it was created by admin or staff, the status will always be "approved"
    const isAdmin = user?.roles?.some((r: string) => r === 'admin' || r === 'sub-admin');
    const relevantTeamIds = [...(performer?.teamIds || []), ...(performer?.teamManageIds || [])];
    const isStaff = relevantTeamIds.length
      ? await this.teamService.checkStaffExistInTeams(toObjectId(user._id), relevantTeamIds)
      : false;
    if (isAdmin || isStaff) {
      status = 'approved';
    }
    // Type video will update the status on the webhook
    if (type === 'image' && !errorMessage) {
      await this.updateOne(
        { _id: moderationId },
        { $set: { status, updatedAt: Date.now() } }
      );
    }

    // For moderation failure, maybe video,...
    if (errorMessage) {
      const adminEmail = SettingService.getByKey('adminEmail').value || process.env.ADMIN_EMAIL;
      const moderation = await this.findOne({ _id: moderationId });
      let compareLink = null;

      switch (moderation.objectType) {
        case 'feed':
          // eslint-disable-next-line no-case-declarations
          const feed = await this.feedService.findById(moderation.objectId);
          if (feed) {
            compareLink = `${process.env.USER_URL}/post/${feed.slug || feed._id}`;
          }
          break;
        default:
          break;
      }

      await Promise.all([
        this.updateOne(
          { _id: moderationId },
          { $set: { status, updatedAt: Date.now() } }
        ),
        this.mailService.send({
          subject: 'New error',
          to: adminEmail,
          data: {
            errorType: 'Sightengine',
            errorMessage,
            compareLink
          },
          template: 'admin-error'
        })
      ]);
    }
  }
}
