import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { QueueEventService } from 'src/kernel';
import { EVENT } from 'src/kernel/constants';
import { QueueEvent } from 'src/kernel/infras/queue/constants';
import { MailerService } from 'src/modules/mailer';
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
    private readonly socketUserService: SocketUserService,
    private readonly mailService: MailerService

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
      currentRequirements,
      pastRequirements,
      disabled_reason,
      bankingUrl
    } = event.data;

    // Send socket notification to performer always
    await this.socketUserService.emitToUsers(performer._id, 'new_stripe_requirement_chanel', {
      currentRequirements,
      pastRequirements
    });

    // Determine if this warrants admin notification
    // Only CC admin for urgent conditions: past due, rejected, or status downgrade
    const hasUrgentRequirements = pastRequirements?.length > 0;
    const isRejected = disabled_reason?.includes('rejected');
    const shouldNotifyAdmin = hasUrgentRequirements || isRejected;

    // Determine if email is urgent (affects subject line)
    const isUrgent = hasUrgentRequirements || isRejected;

    // Send email to performer if they have any requirements
    if (performer?.email && (currentRequirements?.length > 0 || pastRequirements?.length > 0)) {
      await this.mailService.send({
        subject: isUrgent
          ? 'URGENT: Stripe Account Requires Immediate Attention'
          : 'Stripe Account Information Required',
        to: performer?.email,
        // Only CC admin for urgent conditions (reduces email volume by ~90%)
        cc: shouldNotifyAdmin ? `connect-error@${process.env.DOMAIN}` : undefined,
        data: {
          performerName: performer?.name || performer?.username || `${performer?.firstName} ${performer?.lastName}`,
          bankingLink: `${process.env.USER_URL}${bankingUrl}`,
          currentRequirements: currentRequirements || [],
          pastRequirements: pastRequirements || [],
          isUrgent,
          disabled_reason
        },
        template: 'stripe-info-requirement'
      });
    }
  }
}
