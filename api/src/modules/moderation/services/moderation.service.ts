import {
  ForbiddenException, forwardRef, Inject, Injectable, NotFoundException,
  OnModuleInit
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import moment = require('moment');
import { Model, Types } from 'mongoose';
import { toObjectId } from 'src/kernel/helpers/string.helper';
import { ModerationDto } from 'src/modules/moderation/dtos/moderation.dto';
import { UpdateModerationPayload } from 'src/modules/moderation/payloads/moderation.payload';
import { Moderation } from 'src/modules/moderation/schemas/moderation.schema';
import { SightengineService } from 'src/modules/moderation/services/sightengine.service';
import { TeamService } from 'src/modules/team/services';
import { UserDto } from 'src/modules/user/dtos';

@Injectable()
export class ModerationService implements OnModuleInit {
  constructor(
    @InjectModel(Moderation.name) private moderationModel: Model<Moderation>,
    @Inject(forwardRef(() => TeamService))
    private readonly teamService: TeamService,
    @Inject(forwardRef(() => SightengineService))
    private readonly sightengineService: SightengineService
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

  public async create(payload: {
    objectId: string | Types.ObjectId,
    objectType: string,
    sourceId?: string | Types.ObjectId,
    moderatorId?: string | Types.ObjectId,
    moderatorType?: 'moderator' | 'auto-moderator',
    status?: string | 'pending' | 'approved' | 'rejected',
    metadata?: any;
  }, text?: string) {
    const dataPayload = payload;
    // const check = await this.sightengineService.sightengineCheckText(text);
    // if (check) {
    //   let _status = 'pending';
    //   if (check.profanity.matches.find((p) => p.intensity === 'high')) {
    //     _status = 'rejected';
    //   }
    //   dataPayload = {
    //     ...payload, moderatorType: 'auto-moderator', status: _status, metadata: check
    //   };
    // }
    const resp = await this.moderationModel.create(dataPayload);
    await this.syncCache();
    return resp;
  }

  public async find(query?: any) {
    return this.moderationModel.find(query);
  }

  public async findOne(query) {
    return this.moderationModel.findOne(query);
  }

  public async updateTeamFeedStatus(feedId: string | Types.ObjectId, payload: UpdateModerationPayload, user: UserDto) {
    const moderation = await this.moderationModel.findOne({ objectId: toObjectId(feedId) });
    if (!moderation) throw new NotFoundException();

    const team = await this.teamService.findOne({ owners: { $in: user._id } });
    if (!team) throw new ForbiddenException();

    await this.moderationModel.updateOne(
      { _id: moderation._id },
      {
        ...payload,
        moderatorId: user._id,
        updatedAt: Date.now()
      }
    );
    await this.syncCache();
    return {
      moderator: user,
      status: payload.status,
      updatedAt: moment()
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
