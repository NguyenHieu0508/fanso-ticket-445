import {
  ForbiddenException, forwardRef, Inject, Injectable, NotFoundException,
  OnModuleInit
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { uniq } from 'lodash';
import { Model, Types } from 'mongoose';
import { PageableData } from 'src/kernel';
import { toObjectId } from 'src/kernel/helpers/string.helper';
import { ModerationDto } from 'src/modules/moderation/dtos/moderation.dto';
import { ModerationSearchRequest, UpdateModerationPayload } from 'src/modules/moderation/payloads/moderation.payload';
import { Moderation } from 'src/modules/moderation/schemas/moderation.schema';
import { SightengineService } from 'src/modules/moderation/services/sightengine.service';
import { PerformerDto } from 'src/modules/performer/dtos';
import { PerformerService } from 'src/modules/performer/services';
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
    private readonly performerService: PerformerService,
    private readonly userService: UserService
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

  public async checkText(objectId: string | Types.ObjectId, sourceId: string | Types.ObjectId, text: string) {
    const [moderation, performer] = await Promise.all([
      await this.moderationModel.findOne({ objectId }),
      await this.performerService.findById(sourceId)
    ]);
    if (!moderation || !performer) return;
    const autoCheckText = await this.sightengineService.sightengineCheckText(text);
    const isModerateManually = !!(await this.teamService.findOne({
      _id: { $in: [...performer.teamIds, ...performer.teamManageIds] },
      manualModerationAllPosts: true
    }));
    let status = 'pending';
    if (autoCheckText) {
      if (autoCheckText?.profanity?.matches.find((p) => p.intensity === 'high')) {
        status = 'rejected';
      } else if (!autoCheckText?.profanity?.matches?.length && !isModerateManually) {
        status = 'approved';
      }
    }
    await this.updateOne(
      { objectId: moderation.objectId },
      {
        $set: {
          moderatorType: autoCheckText ? 'auto-moderator' : 'moderator',
          status,
          textStatus: status,
          $push: { 'metadata.text': autoCheckText || {} },
          updatedAt: Date.now()
        }
      }
    );
  }

  public async checkStatusWhenFileChanges(objectId: string | Types.ObjectId, sourceId: string | Types.ObjectId, payloadFileIds: string[] | Types.ObjectId[]) {
    const [moderation, performer] = await Promise.all([
      await this.moderationModel.findOne({ objectId }),
      await this.performerService.findById(sourceId)
    ]);
    if (!moderation || !performer) return;
    const isModerateManually = !!(await this.teamService.findOne({
      _id: { $in: [...performer.teamIds, ...performer.teamManageIds] },
      manualModerationAllPosts: true
    }));
    const fileStringIds = moderation?.metadata?.files?.map((file) => file.fileId.toString()) || [];
    /*
     - If the performer deletes some files, it will find the status of the remaining files.
     - If the remaining files have status reject, update the status to reject.
     - If the performer replaces the old file with a new file, the status will be updated to pending, then the status will be updated again when the new file is processed.
    */
    const remainingFiles = moderation?.metadata?.files?.filter((file) => payloadFileIds.includes(file.fileId.toString())) || [];
    const isHaveRejected = remainingFiles.find((f) => f.summary.action === 'reject');
    const newFileIds = payloadFileIds.filter((id) => !fileStringIds.includes(id));
    let status = 'pending';
    if (newFileIds.length) {
      status = 'pending';
    } else if (isHaveRejected) {
      status = 'rejected';
    } else if (!isModerateManually) {
      status = 'approved';
    }
    await this.updateOne(
      { objectId: moderation.objectId },
      {
        $set: {
          status,
          updatedAt: Date.now()
        }
      }
    );
  }

  public async create(payload: {
    objectId: string | Types.ObjectId,
    objectType: string,
    sourceId?: string | Types.ObjectId,
    moderatorId?: string | Types.ObjectId,
    moderatorType?: 'moderator' | 'auto-moderator',
    status?: string | 'pending' | 'approved' | 'rejected',
    metadata?: any;
  }, text?: string, isHaveFile = false as boolean) {
    let dataPayload = payload as any;
    const performer = await this.performerService.findById(dataPayload.sourceId);
    if (!performer) return;
    const isModerateManually = !!(await this.teamService.findOne({
      _id: { $in: [...performer.teamIds, ...performer.teamManageIds] },
      manualModerationAllPosts: true
    }));

    const autoCheckText = await this.sightengineService.sightengineCheckText(text);
    let _status = 'pending';
    if (autoCheckText) {
      if (autoCheckText?.profanity?.matches.find((p) => p.intensity === 'high')) {
        _status = 'rejected';
      } else if (!autoCheckText?.profanity?.matches?.length && !isModerateManually) {
        _status = 'approved';
      }
    }
    /*
      - save moderation of temporary text to textStatus
      - to check moderation of file -> if file rejected status will be rejected, otherwise will get textStatus
    */
    dataPayload = {
      ...payload,
      moderatorType: autoCheckText ? 'auto-moderator' : 'moderator',
      status: isHaveFile ? 'pending' : _status,
      textStatus: _status,
      metadata: {
        text: autoCheckText || {}
      }
    };
    await this.moderationModel.create(dataPayload);
    await this.syncCache();
  }

  public async search(req: ModerationSearchRequest): Promise<PageableData<ModerationDto>> {
    const query = {} as any;

    if (req.status) {
      query.status = req.status;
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

      const moderatorInfo = performerModerate ? new PerformerDto(performerModerate).toResponse(true, true) : new UserDto(adminModerate).toResponse(true);
      // eslint-disable-next-line no-param-reassign
      moderation.moderatorInfo = moderatorInfo;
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

  public async updateOne(query: any, payload: any) {
    const resp = await this.moderationModel.updateOne(query, payload);
    await this.syncCache();
    return resp;
  }
}
