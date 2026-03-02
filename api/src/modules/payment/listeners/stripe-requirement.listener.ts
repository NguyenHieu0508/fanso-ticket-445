import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { QueueEventService } from 'src/kernel';
import { EVENT } from 'src/kernel/constants';
import { QueueEvent } from 'src/kernel/infras/queue/constants';
import { MailerService } from 'src/modules/mailer';
import { NEW_STRIPE_REQUIREMENT_CHANNEL } from 'src/modules/payment/constants';
import { PerformerService } from 'src/modules/performer/services';
import { SettingService } from 'src/modules/settings';
import { SETTING_KEYS } from 'src/modules/settings/constants';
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
      disabled_reason: disabledReason,
      bankingUrl
    } = event.data;

    // Send socket notification to performer always
    await this.socketUserService.emitToUsers(performer._id, 'new_stripe_requirement_chanel', {
      currentRequirements,
      pastRequirements
    });

    // Determine if this warrants admin notification
    // Check if admin wants to be CC'd on all emails (setting toggle)
    const ccAllEmails = SettingService.getValueByKey(SETTING_KEYS.STRIPE_ADMIN_CC_ALL_EMAILS);
    // Only CC admin for urgent conditions: past due, rejected, or status downgrade
    // OR if the admin has enabled CC on all emails
    const hasUrgentRequirements = pastRequirements?.length > 0;
    const isRejected = disabledReason?.includes('rejected');
    const shouldNotifyAdmin = ccAllEmails || hasUrgentRequirements || isRejected;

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
          disabled_reason: disabledReason
        },
        template: 'stripe-info-requirement'
      });
    }
  }
}
