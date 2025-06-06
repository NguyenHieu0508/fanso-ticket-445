/* eslint-disable no-param-reassign */
import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ActionTrackingSearchRequestPayload } from 'src/modules/action-tracking/payloads';
import { PageableData } from 'src/kernel';
import { uniq } from 'lodash';
import { PerformerService } from 'src/modules/performer/services';
import { UserService } from 'src/modules/user/services';
import { TeamService } from 'src/modules/team/services';
import { PerformerDto } from 'src/modules/performer/dtos';
import { UserDto } from 'src/modules/user/dtos';
import { TeamDto } from 'src/modules/team/dtos';
import { ActionTracking } from '../schemas';
import { ActionTrackingDto } from '../../action-tracking/dtos';

@Injectable()
export class AdminActionTrackingService {
  constructor(
    @InjectModel(ActionTracking.name) private actionTrackingModel: Model<ActionTracking>,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @Inject(forwardRef(() => TeamService))
    private readonly teamService: TeamService
  ) { }

  public async search(req: ActionTrackingSearchRequestPayload): Promise<PageableData<ActionTrackingDto>> {
    const query = {} as any;
    if (req.q) {
      query.description = { $regex: req.q };
    }
    if (req.type) {
      query.type = req.type;
    }

    let sort = {} as any;
    if (req.sort && req.sortBy) {
      sort = {
        [req.sortBy]: req.sort
      };
    }
    const [data, total] = await Promise.all([
      this.actionTrackingModel
        .find(query)
        .sort(sort)
        .limit(req.limit)
        .skip(req.offset)
        .lean(),
      this.actionTrackingModel.countDocuments(query)
    ]);

    const actionObjectIds = uniq(data.map((d) => d.actionObjectId));
    const targetIds = uniq(data.map((d) => d.targetId));
    const inviterIds = uniq(data.map((d) => d.inviterId));

    const [actionPerformers, actionUsers, targetPerformers, targetTeams, inviters] = await Promise.all([
      actionObjectIds.length ? this.performerService.findByIds(actionObjectIds) : [],
      actionObjectIds.length ? this.userService.findByIds(actionObjectIds) : [],
      targetIds.length ? this.performerService.findByIds(targetIds) : [],
      targetIds.length ? this.teamService.findByIds(targetIds) : [],
      inviterIds.length ? this.performerService.findByIds(inviterIds) : []
    ]);
    const actions = data.map((v) => new ActionTrackingDto(v));
    actions.forEach((action: ActionTrackingDto) => {
      const actionPerformer = actionPerformers.find((a) => a._id.toString() === action.actionObjectId.toString());
      const actionUser = actionUsers.find((a) => a._id.toString() === action.actionObjectId.toString());
      // performer or user
      action.actionInfo = (actionPerformer && new PerformerDto(actionPerformer).toResponse(true, true))
        || (actionUser && new UserDto(actionUser).toResponse(true, true));

      const targetPerformer = targetPerformers.find((t) => t._id.toString() === action?.targetId?.toString());
      const targetTeam = targetTeams.find((t) => t._id.toString() === action?.targetId?.toString());
      // performer or team
      action.targetInfo = (targetPerformer && new PerformerDto(targetPerformer).toResponse(true, true))
        || (targetTeam && new TeamDto(targetTeam).toResponse(true));

      const inviterInfo = inviters.find((i) => i._id.toString() === action?.inviterId?.toString());
      action.inviterInfo = new PerformerDto(inviterInfo).toResponse(true, true);
    });

    return {
      data: actions,
      total
    };
  }
}
