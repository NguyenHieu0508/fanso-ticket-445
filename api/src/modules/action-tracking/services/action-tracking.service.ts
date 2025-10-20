import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { CreateActionTrackingPayload } from 'src/modules/action-tracking/payloads';
import { REFERRAL_PROVIDER } from 'src/modules/performer/providers';
import { ReferralModel } from 'src/modules/performer/models';
import { ActionTracking } from '../schemas';
import { UserService } from '../../user/services';
import { PerformerService } from '../../performer/services';
import { TeamService } from '../../team/services';

@Injectable()
export class ActionTrackingService {
  constructor(
    @InjectModel(ActionTracking.name) private actionTrackingModel: Model<ActionTracking>,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(forwardRef(() => TeamService))
    private readonly teamService: TeamService,
    @Inject(REFERRAL_PROVIDER)
    private readonly referralModel: Model<ReferralModel>
  ) { }

  public async create(payload: CreateActionTrackingPayload) {
    const actionObject = await this.userService.findById(payload.actionObjectId) || await this.performerService.findById(payload.actionObjectId) as any;
    if (!actionObject) return false;

    const referral = await this.referralModel.findOne({ userId: payload.actionObjectId, code: payload?.inviteCode });
    const inviter = await this.performerService.findById(referral?.sponsorId);

    let description = '';
    let targetId = null;
    switch (payload.type) {
      case 'signup':
        if (inviter) {
          description = `${actionObject?.name || actionObject.username} signed up via ${inviter?.name || inviter.username} invitation`;
        } else {
          description = `${actionObject?.name || actionObject.username} has signed up`;
        }
        break;
      case 'subscribe':
        // eslint-disable-next-line no-case-declarations
        const targetPerformer = await this.performerService.findById(payload?.targetId);
        targetId = targetPerformer?._id;
        if (inviter) {
          description = `${actionObject?.name || actionObject.username || test} subscribed to athlete ${targetPerformer?.name || targetPerformer.username} via ${inviter?.name || inviter.username} invitation`;
        } else {
          description = `${actionObject?.name || actionObject.username} subscribe athlete ${targetPerformer?.name || targetPerformer?.username}`;
        }
        break;
      case 'subscribe-team':
        // eslint-disable-next-line no-case-declarations
        const targetTeam = await this.teamService.findById(payload?.targetId);
        targetId = targetTeam?._id;
        if (inviter) {
          description = `${actionObject?.name || actionObject.username} subscribed to ${targetTeam?.name} team via ${inviter?.name || inviter.username} invitation`;
        } else {
          description = `${actionObject?.name || actionObject.username} subscribe to ${targetTeam?.name} team`;
        }
        break;
      default: description;
    }

    await this.actionTrackingModel.create({
      ...payload,
      actionObjectId: actionObject._id,
      description,
      inviterId: inviter?._id,
      targetId,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    return true;
  }
}
