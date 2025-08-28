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
import { UserService } from 'src/modules/user/services';
import { SCHEDULE_MAIL_NOTIFICATION_DM_AGENDA, SCHEDULE_SEND_MAIL_NOTIFICATION_AGENDA } from '../constants';
import { ConversationService, NotificationMessageService } from '../services';

const SCHEDULE_JOB_REPEAT_PATTERN = '0 0 * * *';

@Injectable()
export class ScheduleNotificationDMAgendaJob {
  constructor(
    private readonly queueService: QueueService,
    private readonly logger: DBLoggerService,
    private readonly performerService: PerformerService,
    private readonly userService: UserService,
    private readonly notificationMessageService: NotificationMessageService,
    private readonly mailService: MailerService,
    private readonly conversationService: ConversationService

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
      const unreadNotifications = await this.notificationMessageService.find({ totalNotReadMessage: { $gt: 0 }, lastSeenMessage: { $lt: moment().subtract(1, 'days').toDate() } });
      const recipientIds = uniq(
        unreadNotifications.map((f) => f.recipientId.toString())
      );
      const conversationIds = uniq(
        unreadNotifications.map((f) => f.conversationId.toString())
      );
      const messageConversations = await this.conversationService.find({ _id: { $in: conversationIds } });
      const senderIds = messageConversations.map((d) => d.lastSenderId);
      const [recipientPerformerInfos, recipientUserInfos, senderPerformerInfos, senderUserInfos] = await Promise.all([
        this.performerService.find({ _id: { $in: recipientIds } }),
        this.userService.find({ _id: { $in: recipientIds } }),
        this.performerService.find({ _id: { $in: senderIds } }),
        this.userService.find({ _id: { $in: senderIds } })
      ]);

      // push user to queue sent mail
      messageConversations.map((conversation) => {
        try {
          let senderInfo = null;
          let recipientInfo = null;
          let detailMessageLink = null;

          if (conversation.recipients[0].source === 'user') {
            senderInfo = senderUserInfos.find((f) => f._id.toString() === conversation.recipients[0].sourceId.toString());
            recipientInfo = recipientPerformerInfos.find((f) => f._id.toString() === conversation.recipients[1].sourceId.toString());
            detailMessageLink = senderInfo?._id ? `${process.env.USER_URL}/messages?toSource=user&toId=${senderInfo?._id?.toString()}` : `${process.env.USER_URL}/messages`;
          } else {
            senderInfo = senderPerformerInfos.find((f) => f._id.toString() === conversation.recipients[0].sourceId.toString());
            recipientInfo = [...recipientUserInfos, ...recipientPerformerInfos].find((f) => f._id.toString() === conversation.recipients[1].sourceId.toString());
            detailMessageLink = senderInfo?._id ? `${process.env.USER_URL}/messages?toSource=performer&toId=${senderInfo?._id?.toString()}` : `${process.env.USER_URL}/messages`;
          }
          if (recipientInfo?.email) {
            this.queueService.add(
              SCHEDULE_SEND_MAIL_NOTIFICATION_AGENDA,
              SCHEDULE_SEND_MAIL_NOTIFICATION_AGENDA,
              {
                data: {
                  email: recipientInfo.email,
                  name: recipientInfo.name,
                  senderName: senderInfo?.name,
                  unreadMessages: conversation.lastMessage || '',
                  detailMessageLink
                }
              }
            );
          }
          return true;
        } catch (e) {
          this.logger.error(e.stack || e, { context: 'schedule-feed.job' });
          return false;
        }
      });
    } catch (e) {
      this.logger.error(e.stack || e, { context: 'schedule-feed.job' });
    } finally {
      typeof done === 'function' && done();
    }
  }

  private async scheduleSendMailNotification(job: Job, done: any) {
    try {
      const {
        email, name, unreadMessages, detailMessageLink, senderName
      } = job.data;
      if (!email) {
        this.logger.warn('Missing email in job data', { context: 'schedule-feed.job' });
        done();
      }
      await this.mailService.send({
        subject: 'Notification Read Message',
        to: email,
        data: {
          performerName: name, unreadMessages, detailMessageLink, senderName
        },
        template: 'mail-notification-dm',
        tracking: { click: false, clickText: false, open: true }
      });
    } catch (e) {
      this.logger.error(e.stack || e, { context: 'schedule-feed.job' });
    }
  }
}
