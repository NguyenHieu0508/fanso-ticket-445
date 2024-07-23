import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { QueueEventService } from 'src/kernel';
import { EVENT } from 'src/kernel/constants';
import { QueueEvent } from 'src/kernel/infras/queue/constants';
import { MailerService } from 'src/modules/mailer/services';
import { PERFORMER_UPDATE_STATUS_CHANNEL, VERIFY_DOCUMENT_STATUS_CHANNEL } from 'src/modules/performer/constants';

const PERFORMER_STATUS_TOPIC = 'PERFORMER_STATUS_TOPIC';
const VERIFY_DOCUMENT_STATUS_TOPIC = 'VERIFY_DOCUMENT_STATUS_TOPIC';

@Injectable()
export class UpdatePerformerStatusListener {
  constructor(
    private readonly queueEventService: QueueEventService,
    @Inject(forwardRef(() => MailerService))
    private readonly mailService: MailerService
  ) {
    this.queueEventService.subscribe(
      PERFORMER_UPDATE_STATUS_CHANNEL,
      PERFORMER_STATUS_TOPIC,
      this.handleUpdateStatus.bind(this)
    );
    this.queueEventService.subscribe(
      VERIFY_DOCUMENT_STATUS_CHANNEL,
      VERIFY_DOCUMENT_STATUS_TOPIC,
      this.handleSendMail.bind(this)
    );
  }

  public async handleUpdateStatus({ data: event }: QueueEvent<Record<string, any>>) {
    if (![EVENT.UPDATED].includes(event.eventName)) {
      return;
    }
    const {
      oldVerifiedDocument, verifiedDocument, email, name
    } = event.data;
    if (oldVerifiedDocument) {
      return;
    }
    if (email && verifiedDocument) {
      await this.mailService.send({
        subject: 'Account approval',
        to: email,
        data: { name, link: process.env.USER_URL },
        template: 'approved-performer-account'
      });
    }
  }

  public async handleSendMail({ data: event }: QueueEvent<Record<string, any>>) {
    if (![EVENT.REJECTED].includes(event.eventName)) {
      return;
    }
    const {
      verifiedDocument, email, name
    } = event.data;
    if (email && !verifiedDocument) {
      await this.mailService.send({
        subject: 'Document rejected',
        to: email,
        data: { name },
        template: 'rejected-document-account'
      });
    }
  }
}
