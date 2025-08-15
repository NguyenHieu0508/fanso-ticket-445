import { Inject, Injectable } from '@nestjs/common';
import { Model } from 'mongoose';
import { QueueEventService } from 'src/kernel';
import { EVENT } from 'src/kernel/constants';
import { QueueEvent } from 'src/kernel/infras/queue/constants';
import { DELETE_PERFORMER_CHANNEL } from 'src/modules/performer/constants';
import { PerformerDto } from 'src/modules/performer/dtos';
import { OTHER_SCHOOL_PROVIDER } from 'src/modules/performer/providers';
import { OtherSchoolModel } from 'src/modules/performer/models';
import { TeamService } from 'src/modules/team/services';
import { ObjectId } from 'mongodb';
import { BoosterGroupService } from 'src/modules/booster-group/services';

const DELETE_PERFORMER_TOPIC = 'DELETE_PERFORMER_TOPIC';

@Injectable()
export class DeletePerformerListener {
  constructor(
    private readonly queueEventService: QueueEventService,
    @Inject(OTHER_SCHOOL_PROVIDER)
    private readonly otherSchoolModel: Model<OtherSchoolModel>,
    private readonly teamService: TeamService,
    private readonly boosterGroupService: BoosterGroupService
  ) {
    this.queueEventService.subscribe(
      DELETE_PERFORMER_CHANNEL,
      DELETE_PERFORMER_TOPIC,
      this.handleDeleteData.bind(this)
    );
  }

  private async handleDeleteData({ data: event }: QueueEvent<Record<string, any>>): Promise<void> {
    if (event.eventName !== EVENT.DELETED) return;
    const performer = event.data as PerformerDto;
    const performerId = new ObjectId(performer._id);
    await Promise.all([
      this.teamService.updateMany(
        {},
        {
          $pull: {
            memberIds: performerId,
            owners: performerId,
            pendingMemberIds: performerId,
            virtualMemberIds: performerId
          }
        }
      ),
      this.otherSchoolModel.deleteOne({ objectId: performerId }),
      this.boosterGroupService.deleteOne({ sourceId: performerId })
    ]);
  }
}
