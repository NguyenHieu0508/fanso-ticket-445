import {
  Injectable
} from '@nestjs/common';
import { Job } from 'bullmq';
import {
  QueueService
} from 'src/kernel';
import { DBLoggerService } from 'src/modules/logger';
import { PerformerService } from 'src/modules/performer/services';
import { uniq } from 'lodash';
import * as moment from 'moment';
import { MailerService } from 'src/modules/mailer';
import { SCHEDULE_MAIL_NOTIFICATION_DM_AGENDA, SCHEDULE_SEND_MAIL_NOTIFICATION_AGENDA } from '../constants';
import { ConversationService, NotificationMessageService } from '../services';

const SCHEDULE_JOB_REPEAT_PATTERN = '*/5 * * * *'; // run job every 5m

@Injectable()
export class ScheduleNotificationDMAgendaJob {
  constructor(
    private readonly queueService: QueueService,
    private readonly logger: DBLoggerService,
    private readonly performerService: PerformerService,
    private readonly notificationMessageService: NotificationMessageService,
    private readonly conversationService: ConversationService,
    private readonly mailService: MailerService

  ) {
    this.defineJobs();
  }

  private async defineJobs() {
    await this.addJobQueue();
    this.queueService.processWorker(SCHEDULE_MAIL_NOTIFICATION_DM_AGENDA, this.scheduleMailNotification.bind(this));
    this.queueService.processWorker(SCHEDULE_SEND_MAIL_NOTIFICATION_AGENDA, this.scheduleSendMailNotification.bind(this));
  }

  private async addJobQueue() {
    await this.queueService.add(SCHEDULE_MAIL_NOTIFICATION_DM_AGENDA, SCHEDULE_MAIL_NOTIFICATION_DM_AGENDA, {
      jobOptions: {
        repeat: {
          pattern: SCHEDULE_JOB_REPEAT_PATTERN
        },
        jobId: SCHEDULE_MAIL_NOTIFICATION_DM_AGENDA,
        removeOnComplete: true,
        removeOnFail: true
      },
      jobUnique: true
    });
  }

  private async scheduleMailNotification(job: Job, done: any) {
    try {
      if (!this.queueService.isInActiveQueueJob(job)) return;
      const {
        repeat
      } = job.opts;
      if (repeat.jobId !== SCHEDULE_MAIL_NOTIFICATION_DM_AGENDA || repeat?.pattern !== SCHEDULE_JOB_REPEAT_PATTERN) return;

      const notifications = await this.notificationMessageService.find({ totalNotReadMessage: { $gt: 0 } });

      const conversationIds = uniq(
        notifications.map((f) => f.conversationId.toString())
      );
      const unreadConversations = await this.conversationService.find({ _id: { $in: conversationIds }, lastMessageCreatedAt: { $lt: moment().subtract(1, 'days').toDate() } });
      const sourceIds = uniq(
        unreadConversations
          .map((f) => f.recipients?.[1]?.sourceId?.toString())
          .filter(Boolean)
      );

      const recipientInfos = await this.performerService.find({ _id: { $in: sourceIds } });
      // push user to queue sent mail
      await Promise.all(
        recipientInfos.map((recipient) => {
          if (!recipient.email) return;
          this.queueService.add(
            SCHEDULE_SEND_MAIL_NOTIFICATION_AGENDA,
            SCHEDULE_SEND_MAIL_NOTIFICATION_AGENDA,
            {
              data: {
                email: recipient.email,
                name: recipient.name
              }
            }
          );
          // eslint-disable-next-line consistent-return
          return true;
        })
      );
    } catch (e) {
      this.logger.error(e.stack || e, { context: 'schedule-feed.job' });
    } finally {
      typeof done === 'function' && done();
    }
  }

  private async scheduleSendMailNotification(job: Job, done: any) {
    try {
      const { email, name } = job.data;
      if (!email) {
        this.logger.warn('Missing email in job data', { context: 'schedule-feed.job' });
        done();
      }
      await this.mailService.send({
        subject: 'Notification Read Message',
        to: email,
        data: { performerName: name },
        template: 'mail-notification-dm'
      });
    } catch (e) {
      this.logger.error(e.stack || e, { context: 'schedule-feed.job' });
    }
  }
}
