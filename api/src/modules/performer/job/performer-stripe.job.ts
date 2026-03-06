import {
  Inject,
  Injectable
} from '@nestjs/common';
import { Job } from 'bullmq';
import {
  QueueService
} from 'src/kernel';
import { DBLoggerService } from 'src/modules/logger';
import { MailerService } from 'src/modules/mailer';
import { Model } from 'mongoose';
import { StripeConnectAccountModel } from 'src/modules/payment/models';
import { STRIPE_CONNECT_ACCOUNT_MODEL_PROVIDER } from 'src/modules/payment/providers';
import { PerformerService } from 'src/modules/performer/services';
import { SETTING_KEYS } from 'src/modules/settings/constants';
import { SettingService } from 'src/modules/settings';
import { SCHEDULE_SEND_MAIL_STRIPE_RESTRICTED_AGENDA, SCHEDULE_SEND_MAIL_STRIPE_ONBOARDING_REMINDER_AGENDA, SCHEDULE_SEND_MAIL_ERROR_REMINDER_REPEAT_AGENDA } from '../constants';
import { PerformerModel } from '../models';
import { PERFORMER_MODEL_PROVIDER } from '../providers';

const SCHEDULE_JOB_REPEAT_PATTERN = '0 12 * * 1'; // 12:00 AM every Monday (1) and Thursday (4)
const ONBOARDING_REMINDER_REPEAT_PATTERN = '0 12 * * *';
const ERROR_REMINDER_REPEAT_PATTERN = '*/2 * * * *';

const tz = 'America/Los_Angeles'; // timezone

@Injectable()
export class PerformerStripeJob {
  constructor(
    private readonly queueService: QueueService,
    private readonly logger: DBLoggerService,
    @Inject(STRIPE_CONNECT_ACCOUNT_MODEL_PROVIDER)
    private readonly stripeConnectAccountModel: Model<StripeConnectAccountModel>,
    private readonly mailService: MailerService,
    private readonly performerService: PerformerService,
    @Inject(PERFORMER_MODEL_PROVIDER)
    private readonly performerModel: Model<PerformerModel>,
    private readonly settingService: SettingService

  ) {
    this.defineJobs();
  }

  private async defineJobs() {
    await this.addStripeProblemJobQueue();
    this.queueService.processWorker(SCHEDULE_SEND_MAIL_STRIPE_RESTRICTED_AGENDA, this.sendEmailWhenStripeHasProblem.bind(this));

    await this.addOnboardingReminderJobQueue();
    this.queueService.processWorker(SCHEDULE_SEND_MAIL_STRIPE_ONBOARDING_REMINDER_AGENDA, this.sendStripeConnectReminderEmail.bind(this));

    await this.addErrorReminderJobQueue();
    this.queueService.processWorker(SCHEDULE_SEND_MAIL_ERROR_REMINDER_REPEAT_AGENDA, this.sendStripeErrorReminderEmail.bind(this));
  }

  private async addStripeProblemJobQueue() {
    await this.queueService.add(SCHEDULE_SEND_MAIL_STRIPE_RESTRICTED_AGENDA, SCHEDULE_SEND_MAIL_STRIPE_RESTRICTED_AGENDA, {
      jobOptions: {
        repeat: {
          pattern: SCHEDULE_JOB_REPEAT_PATTERN,
          tz
        },
        jobId: SCHEDULE_SEND_MAIL_STRIPE_RESTRICTED_AGENDA,
        removeOnComplete: true,
        removeOnFail: true
      },
      jobUnique: true
    });
  }

  private async addErrorReminderJobQueue() {
    await this.queueService.add(
      SCHEDULE_SEND_MAIL_ERROR_REMINDER_REPEAT_AGENDA,
      SCHEDULE_SEND_MAIL_ERROR_REMINDER_REPEAT_AGENDA,
      {
        jobOptions: {
          repeat: {
            pattern: ERROR_REMINDER_REPEAT_PATTERN,
            tz
          },
          jobId: SCHEDULE_SEND_MAIL_ERROR_REMINDER_REPEAT_AGENDA,
          removeOnComplete: true,
          removeOnFail: true
        },
        jobUnique: true
      }
    );
  }

  private async addOnboardingReminderJobQueue() {
    await this.queueService.add(
      SCHEDULE_SEND_MAIL_STRIPE_ONBOARDING_REMINDER_AGENDA,
      SCHEDULE_SEND_MAIL_STRIPE_ONBOARDING_REMINDER_AGENDA,
      {
        jobOptions: {
          repeat: {
            pattern: ONBOARDING_REMINDER_REPEAT_PATTERN,
            tz
          },
          jobId: SCHEDULE_SEND_MAIL_STRIPE_ONBOARDING_REMINDER_AGENDA,
          removeOnComplete: true,
          removeOnFail: true
        },
        jobUnique: true
      }
    );
  }

  // private getCredentials() {
  //   const secretKey = SettingService.getValueByKey(SETTING_KEYS.STRIPE_SECRET_KEY);
  //   const stripe = new Stripe(secretKey, {
  //     apiVersion: '2024-06-20'
  //   });
  //   return stripe;
  // }

  private async sendEmailWhenStripeHasProblem(job: Job, done: any) {
    try {
      if (!this.queueService.isInActiveQueueJob(job)) return;
      const { repeat } = job.opts;
      if (repeat.jobId !== SCHEDULE_SEND_MAIL_STRIPE_RESTRICTED_AGENDA || repeat?.pattern !== SCHEDULE_JOB_REPEAT_PATTERN) return;
      const [
        stripeNotificationRestrictedAccounts,
        stripeNotificationDisabledAccounts
      ] = await Promise.all([
        this.settingService.getKeyValue(SETTING_KEYS.STRIPE_NOTIFICATION_RESTRICTED_ACCOUNTS),
        this.settingService.getKeyValue(SETTING_KEYS.STRIPE_NOTIFICATION_DISABLED_ACCOUNTS)
      ]);

      // Nothing to notify if both notification settings are disabled.
      if (!stripeNotificationRestrictedAccounts && !stripeNotificationDisabledAccounts) return;
      let isDone = false;
      const PAGE_SIZE = 50;
      const array = Array.from({ length: 1000 }).map((val, index) => (index));
      await array.reduce(async (lp, i) => {
        await lp;
        if (isDone) return Promise.resolve();
        const stripeAccounts = await this.stripeConnectAccountModel
          .find({
            type: 'performer_account',
            $or: [
              { status: 'restricted' },
              { chargesEnabled: false }
            ]
          })
          .limit(PAGE_SIZE)
          .skip(PAGE_SIZE * i);
        if (!stripeAccounts.length) {
          isDone = true;
        }
        await stripeAccounts.reduce(async (cb, stripeAccount) => {
          await cb;
          const performer = await this.performerService.findById(stripeAccount.sourceId);
          if (!performer) return;
          const performerName = performer?.name || performer.username;
          // const stripe = this.getCredentials();
          // const stripeLoginLink = await stripe.accounts.createLoginLink(stripeAccount.accountId);

          // Stripe account can't receive money
          if (!stripeAccount.chargesEnabled && stripeNotificationDisabledAccounts) {
            await this.mailService.send({
              subject: 'Stripe Account Unable To Receive Funds',
              to: performer.email,
              cc: `connect-error@${process.env.DOMAIN}`,
              // data: { performerName, stripeLoginLink: stripeLoginLink?.url },
              data: { performerName, bankingLink: `${process.env.USER_URL}/banking` },
              template: 'send-email-when-stripe-account-cannot-receive-money'
            });
          }

          // Stripe account is restricted
          if (stripeAccount.status === 'restricted' && stripeNotificationRestrictedAccounts) {
            await this.mailService.send({
              subject: 'Stripe Account Is Restricted',
              to: performer.email,
              cc: `connect-error@${process.env.DOMAIN}`,
              // data: { performerName, stripeLoginLink: stripeLoginLink?.url },
              data: { performerName, bankingLink: `${process.env.USER_URL}/banking` },
              template: 'send-email-when-stripe-status-is-restricted'
            });
          }
        }, Promise.resolve());
        return Promise.resolve();
      }, Promise.resolve());
    } catch (e) {
      this.logger.error(e.stack || e, { context: 'send-email-when-stripe-account-has-problem.job' });
    } finally {
      typeof done === 'function' && done();
    }
  }

  private async sendStripeConnectReminderEmail(job: Job, done: any) {
    try {
      if (!this.queueService.isInActiveQueueJob(job)) return;
      const { repeat } = job.opts;
      if (
        repeat.jobId !== SCHEDULE_SEND_MAIL_STRIPE_ONBOARDING_REMINDER_AGENDA
        || repeat?.pattern !== ONBOARDING_REMINDER_REPEAT_PATTERN
      ) return;

      const now = new Date();
      const PAGE_SIZE = 50;
      let page = 0;
      let isDone = false;
      const REMINDER_DAYS = [2, 10, 30];

      while (!isDone) {
        // eslint-disable-next-line no-await-in-loop
        const performers = await this.performerModel.find({
          stripeAccountId: { $exists: false }
        })
          .limit(PAGE_SIZE)
          // eslint-disable-next-line no-plusplus
          .skip(PAGE_SIZE * page++);

        if (!performers.length) {
          isDone = true;
          return;
        }
        // eslint-disable-next-line no-await-in-loop
        await performers.reduce(async (cb, performer) => {
          await cb;
          const createdAt = new Date(performer.createdAt);
          const daysDiff = Math.floor(
            (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60 * 24)
          );
          if (!REMINDER_DAYS.includes(daysDiff)) return;

          await this.mailService.send({
            subject: 'Reminder to complete Stripe Connect Registration on Booster',
            to: performer.email,
            data: {
              performerName: performer?.name || performer?.username,
              bankingLink: `${process.env.USER_URL}/banking`
            },
            template: 'remind-complete-stripe-connect'
          });
        }, Promise.resolve());
      }
    } catch (e) {
      this.logger.error(e.stack || e, {
        context: 'send-stripe-connect-reminder.job'
      });
    } finally {
      typeof done === 'function' && done();
    }
  }

  private parseReminderDays(input: any) {
    if (!input || typeof input !== 'string') return [];
    const parts = input.split(',').map((p) => p.trim()).filter(Boolean);
    const result: number[] = [];

    // eslint-disable-next-line no-restricted-syntax
    for (const p of parts) {
      if (!/^\d+$/.test(p)) {
        throw new Error(`Invalid reminder day: "${p}"`);
      }
      const num = parseInt(p, 10);
      if (num <= 0) {
        throw new Error(`Reminder day must be positive: "${p}"`);
      }
      result.push(num);
    }
    return result;
  }

  private async sendStripeErrorReminderEmail(job: Job, done: any) {
    try {
      if (!this.queueService.isInActiveQueueJob(job)) return;
      const { repeat } = job.opts;
      if (
        repeat.jobId !== SCHEDULE_SEND_MAIL_ERROR_REMINDER_REPEAT_AGENDA
        || repeat?.pattern !== ERROR_REMINDER_REPEAT_PATTERN
      ) return;

      const stripeErrorRemindEnable = await this.settingService.getKeyValue(SETTING_KEYS.STRIPE_ERROR_REMINDER_ENABLED);
      const stripeErrorReminderScheduler = await this.settingService.getKeyValue(SETTING_KEYS.STRIPE_ERROR_REMINDER_SCHEDULER);

      if (!stripeErrorRemindEnable || !stripeErrorReminderScheduler) return;
      let REMINDER_DAYS: number[];

      try {
        REMINDER_DAYS = this.parseReminderDays(stripeErrorReminderScheduler);
      } catch (e) {
        return;
      }

      const now = new Date();
      const PAGE_SIZE = 50;
      let page = 0;
      let isDone = false;

      while (!isDone) {
        // eslint-disable-next-line no-await-in-loop
        const stripeAccounts = await this.stripeConnectAccountModel
          .find({
            currentlyDue: { $exists: true, $ne: [] }
          })
          .limit(PAGE_SIZE)
          // eslint-disable-next-line no-plusplus
          .skip(PAGE_SIZE * page++);

        if (!stripeAccounts.length) {
          isDone = true;
          return;
        }
        // eslint-disable-next-line no-await-in-loop
        await stripeAccounts.reduce(async (cb, stripeAccount) => {
          await cb;
          const currentlyDueUpdatedDay = new Date(stripeAccount.currentlyDueUpdatedDay);
          const daysDiff = Math.floor(
            (now.getTime() - currentlyDueUpdatedDay.getTime()) / (1000 * 60 * 60 * 24)
          );
          if (!REMINDER_DAYS.includes(daysDiff)) return;

          const performer = await this.performerService.findById(stripeAccount.sourceId);
          if (!performer) return;

          if (performer?.email) {
            await this.mailService.send({
              subject: 'Stripe Info Requirement',
              to: performer?.email,
              cc: `connect-error@${process.env.DOMAIN}`,
              data: {
                performerName: performer?.name || performer?.username || `${performer?.firstName} ${performer?.lastName}`,
                bankingLink: `${process.env.USER_URL}/banking`
              },
              template: 'stripe-info-requirement'
            });
            this.performerModel.updateOne(
              { _id: performer._id },
              { $inc: { stripeCurrentlyDue: 1 } }
            );
            await this.stripeConnectAccountModel.updateOne(
              { _id: stripeAccount._id },
              { $set: { currentlyDueUpdatedDay: new Date() } }
            );
          }
        }, Promise.resolve());
      }
    } catch (e) {
      this.logger.error(e.stack || e, {
        context: 'send-stripe-connect-reminder.job'
      });
    } finally {
      typeof done === 'function' && done();
    }
  }
}
