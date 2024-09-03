import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { QueueEventService } from 'src/kernel';
import { EVENT } from 'src/kernel/constants';
import { QueueEvent } from 'src/kernel/infras/queue/constants';
import { NEW_STRIPE_REQUIREMENT_CHANNEL } from 'src/modules/payment/constants';
import { PerformerService } from 'src/modules/performer/services';
import { SocketUserService } from 'src/modules/socket/services/socket-user.service';

const STRIPE_REQUIREMENT_TOPIC = 'STRIPE_REQUIREMENT_TOPIC';

@Injectable()
export class StripeRequirementListener {
  constructor(
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    private readonly queueEventService: QueueEventService,
    private readonly socketUserService: SocketUserService
  ) {
    this.queueEventService.subscribe(
      NEW_STRIPE_REQUIREMENT_CHANNEL,
      STRIPE_REQUIREMENT_TOPIC,
      this.handler.bind(this)
    );
  }

  public async handler({ data: event }: QueueEvent<Record<string, any>>) {
    if (![EVENT.CREATED, EVENT.DELETED].includes(event.eventName)) {
      return;
    }
    const {
      performer,
      newRequirements
    } = event.data;
    await this.socketUserService.emitToUsers(performer._id, 'new_stripe_requirement_chanel', {
      newRequirements
    });
    this.performerService.updateOne(
      {
        _id: performer._id
      },
      {
        stripeCurrentlyDue: newRequirements
      }
    );
  }
}
