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
// import { SettingService } from 'src/modules/settings';
// import { SETTING_KEYS } from 'src/modules/settings/constants';
// import Stripe from 'stripe';
import { SCHEDULE_SEND_MAIL_STRIPE_RESTRICTED_AGENDA } from '../constants';

const SCHEDULE_JOB_REPEAT_PATTERN = '0 12 * * 1,4'; // 12:00 AM every Monday (1) and Thursday (4)
const tz = 'America/Los_Angeles'; // timezone

@Injectable()
export class PerformerStripeJob {
  constructor(
    private readonly queueService: QueueService,
    private readonly logger: DBLoggerService,
    @Inject(STRIPE_CONNECT_ACCOUNT_MODEL_PROVIDER)
    private readonly stripeConnectAccountModel: Model<StripeConnectAccountModel>,
    private readonly mailService: MailerService,
    private readonly performerService: PerformerService

  ) {
    this.defineJobs();
  }

  private async defineJobs() {
    await this.addJobQueue();
    this.queueService.processWorker(SCHEDULE_SEND_MAIL_STRIPE_RESTRICTED_AGENDA, this.sendEmailWhenStripeHasProblem.bind(this));
  }

  private async addJobQueue() {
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
}
