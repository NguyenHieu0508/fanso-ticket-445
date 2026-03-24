import {
  Injectable
} from '@nestjs/common';
import { Job } from 'bullmq';
import {
  QueueService
} from 'src/kernel';
import { DBLoggerService } from 'src/modules/logger';
import { PerformerService } from 'src/modules/performer/services';
import * as moment from 'moment';
import { MailerService } from 'src/modules/mailer';
import { UserService } from 'src/modules/user/services';
import { uniq } from 'lodash';
import { TeamService } from 'src/modules/team/services';
import { SettingService } from 'src/modules/settings/services';
import { SETTING_KEYS } from 'src/modules/settings/constants';
import { SUBSCRIPTION_STATUS } from 'src/modules/subscription/constants';
import { SubscriptionService } from 'src/modules/subscription/services/subscription.service';
import { CONVERSATION_TYPE, SCHEDULE_MAIL_NOTIFICATION_DM_AGENDA, SCHEDULE_SEND_MAIL_NOTIFICATION_AGENDA } from '../constants';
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
    private readonly conversationService: ConversationService,
    private readonly teamService: TeamService,
    private readonly subscriptionService: SubscriptionService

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

  private shouldSendEmail(notificationMessage: any) {
    /*
      https://trello.com/c/CJsiLxF2/440-back-off-on-daily-reminders-for-dms
      - The first reminder will be sent 1 day after sending the message, the second reminder will be sent 3 days after the first, and the third reminder will be sent 4 days after the second
      - Stop sending after sending 3 times
    */
    const now = moment();
    if (notificationMessage.sendReminderCount === 0) {
      // after 1 day from createdAt
      return now.diff(moment(notificationMessage.createdAt), 'days') >= 1;
    }
    if (notificationMessage.sendReminderCount === 1) {
      // 3 days since lastSentReminderAt
      return notificationMessage.lastSentReminderAt ? now.diff(moment(notificationMessage.lastSentReminderAt), 'days') >= 3 : false;
    }
    if (notificationMessage.sendReminderCount === 2) {
      // 4 days since lastSentReminderAt
      return notificationMessage.lastSentReminderAt ? now.diff(moment(notificationMessage.lastSentReminderAt), 'days') >= 4 : false;
    }
    return false;
  }

  private async scheduleMailNotification(job: Job, done: any) {
    try {
      if (!this.queueService.isInActiveQueueJob(job)) return;
      const {
        repeat
      } = job.opts;
      if (repeat.jobId !== SCHEDULE_MAIL_NOTIFICATION_DM_AGENDA || repeat?.pattern !== SCHEDULE_JOB_REPEAT_PATTERN) return;

      const isEnabled = SettingService.getValueByKey(SETTING_KEYS.EMAIL_NOTIFICATION_NEW_MESSAGE);
      if (!isEnabled) return;

      const unreadNotifications = await this.notificationMessageService.find(
        {
          totalNotReadMessage: { $gt: 0 },
          // lastSeenMessage: { $lt: moment().subtract(1, 'days').toDate() },
          sendReminderCount: { $lt: 3 }
        }
      );
      const conversationIds = uniq(
        unreadNotifications.map((f) => f.conversationId.toString())
      );

      const conversations = await this.conversationService.find({ _id: { $in: conversationIds }, type: CONVERSATION_TYPE.PRIVATE });
      const senderIds = conversations.map((d) => d.lastSenderId);
      const [senderPerformerInfos, senderUserInfos] = await Promise.all([
        this.performerService.find({ _id: { $in: senderIds } }),
        this.userService.find({ _id: { $in: senderIds } })
      ]);
      const senderInfos = [...senderPerformerInfos, ...senderUserInfos];
      unreadNotifications.reduce(async (cb, unreadNotification) => {
        await cb;
        if (unreadNotification && this.shouldSendEmail(unreadNotification)) {
          try {
          // remind performer
            const conversation = conversations.find((f) => f._id.toString() === unreadNotification.conversationId.toString());
            const senderInfo = senderInfos.find((f) => f._id.toString() === conversation.lastSenderId.toString());
            const performer = await this.performerService.findById(unreadNotification.recipientId);
            let detailMessageLink = '';
            if (performer && performer.email !== senderInfo.email) {
              detailMessageLink = senderInfo?._id ? `${process.env.USER_URL}/messages?toSource=user&toId=${senderInfo?._id?.toString()}` : `${process.env.USER_URL}/messages`;
              this.queueService.add(
                SCHEDULE_SEND_MAIL_NOTIFICATION_AGENDA,
                SCHEDULE_SEND_MAIL_NOTIFICATION_AGENDA,
                {
                  data: {
                    email: performer.email,
                    name: performer.name,
                    senderName: senderInfo?.name || 'athlete',
                    unreadMessages: conversation?.lastMessage || '',
                    detailMessageLink
                  }
                }
              );
              await this.notificationMessageService.updateOne(
                { _id: unreadNotification._id },
                {
                  $inc: { sendReminderCount: 1 },
                  $set: {
                    lastSentReminderAt: new Date(),
                    updatedAt: new Date()
                  }
                }
              );
            }
            // remind user
            const user = await this.userService.findById(unreadNotification.recipientId);
            if (user && user.email !== senderInfo.email) {
              const [isSubscribed, teams] = await Promise.all([
                this.subscriptionService.checkSubscribed(senderInfo._id, user._id),
                this.teamService.find({ $or: [{ memberIds: senderInfo._id }, { owners: senderInfo._id }] })
              ]);
              const teamIds = teams.map((t) => t._id);
              const isTeamSubscribed = teamIds.length ? await this.subscriptionService.findSubscriptionList({
                userId: user._id,
                teamId: { $in: teamIds },
                status: SUBSCRIPTION_STATUS.ACTIVE,
                expiredAt: { $gt: moment().toDate() }
              }) : [];
              if (isSubscribed || isTeamSubscribed.length) {
                detailMessageLink = senderInfo?._id ? `${process.env.USER_URL}/messages?toSource=performer&toId=${senderInfo?._id?.toString()}` : `${process.env.USER_URL}/messages`;
                this.queueService.add(
                  SCHEDULE_SEND_MAIL_NOTIFICATION_AGENDA,
                  SCHEDULE_SEND_MAIL_NOTIFICATION_AGENDA,
                  {
                    data: {
                      email: user.email,
                      name: user.name,
                      senderName: senderInfo?.name,
                      unreadMessages: conversation?.lastMessage || '',
                      detailMessageLink
                    }
                  }
                );
                await this.notificationMessageService.updateOne(
                  { _id: unreadNotification._id },
                  {
                    $inc: { sendReminderCount: 1 },
                    $set: {
                      lastSentReminderAt: new Date(),
                      updatedAt: new Date()
                    }
                  }
                );
              }
            }
          } catch (e) {
            this.logger.error(e.stack || e, { context: 'message.job' });
          }
        }
        return Promise.resolve();
      }, Promise.resolve());
    } catch (e) {
      this.logger.error(e.stack || e, { context: 'message.job' });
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
        this.logger.warn('Missing email in job data', { context: 'message.job' });
        done();
      }
      await this.mailService.send({
        subject: 'Notification Read Message',
        to: email,
        data: {
          performerName: name, unreadMessages, detailMessageLink, senderName
        },
        template: 'mail-notification-dm'
      });
    } catch (e) {
      this.logger.error(e.stack || e, { context: 'message.job' });
    }
  }
}
