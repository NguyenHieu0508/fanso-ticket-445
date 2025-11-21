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
import { SCHEDULE_SEND_MAIL_STRIPE_RESTRICTED_AGENDA, SCHEDULE_SEND_MAIL_STRIPE_ONBOARDING_REMINDER_AGENDA } from '../constants';
import { PerformerModel } from '../models';
import { PERFORMER_MODEL_PROVIDER } from '../providers';

const SCHEDULE_JOB_REPEAT_PATTERN = '0 12 * * 1,4'; // 12:00 AM every Monday (1) and Thursday (4)
const ONBOARDING_REMINDER_REPEAT_PATTERN = '0 13 * * *';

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
    private readonly performerModel: Model<PerformerModel>

  ) {
    this.defineJobs();
  }

  private async defineJobs() {
    await this.addStripeProblemJobQueue();
    this.queueService.processWorker(SCHEDULE_SEND_MAIL_STRIPE_RESTRICTED_AGENDA, this.sendEmailWhenStripeHasProblem.bind(this));

    await this.addOnboardingReminderJobQueue();
    this.queueService.processWorker(SCHEDULE_SEND_MAIL_STRIPE_ONBOARDING_REMINDER_AGENDA, this.sendStripeConnectReminderEmail.bind(this));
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
          if (!stripeAccount.chargesEnabled) {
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
          if (stripeAccount.status === 'restricted') {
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
      const REMINDER_DAYS = [506, 507, 515];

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
}
