import {
  Inject,
  Injectable
} from '@nestjs/common';
import { Job } from 'bullmq';
import {
  QueueService
} from 'src/kernel';
import { DBLoggerService } from 'src/modules/logger';
import { Model } from 'mongoose';
import { StripeConnectAccountModel } from 'src/modules/payment/models';
import { STRIPE_CONNECT_ACCOUNT_MODEL_PROVIDER } from 'src/modules/payment/providers';
import moment = require('moment');
import { SCHEDULE_STRIPE_CONNECT_ACCOUNTS_DISCONNECTED_NINETY_DAYS } from '../constants';

const SCHEDULE_JOB_REPEAT_PATTERN = '0 0 * * *';
const tz = 'America/Los_Angeles'; // timezone

@Injectable()
export class StripeConnectJob {
  constructor(
    private readonly queueService: QueueService,
    private readonly logger: DBLoggerService,
    @Inject(STRIPE_CONNECT_ACCOUNT_MODEL_PROVIDER)
    private readonly stripeConnectAccountModel: Model<StripeConnectAccountModel>

  ) {
    this.defineJobs();
  }

  private async defineJobs() {
    await this.stripeConnectAccountDisconnectedJobQueue();
    this.queueService.processWorker(SCHEDULE_STRIPE_CONNECT_ACCOUNTS_DISCONNECTED_NINETY_DAYS, this.deleteStripeConnectAccountDisconnectedNinetyDays.bind(this));
  }

  private async stripeConnectAccountDisconnectedJobQueue() {
    await this.queueService.add(SCHEDULE_STRIPE_CONNECT_ACCOUNTS_DISCONNECTED_NINETY_DAYS, SCHEDULE_STRIPE_CONNECT_ACCOUNTS_DISCONNECTED_NINETY_DAYS, {
      jobOptions: {
        repeat: {
          pattern: SCHEDULE_JOB_REPEAT_PATTERN,
          tz
        },
        jobId: SCHEDULE_STRIPE_CONNECT_ACCOUNTS_DISCONNECTED_NINETY_DAYS,
        removeOnComplete: true,
        removeOnFail: true
      },
      jobUnique: true
    });
  }

  private async deleteStripeConnectAccountDisconnectedNinetyDays(job: Job, done: any) {
    try {
      if (!this.queueService.isInActiveQueueJob(job)) return;
      const { repeat } = job.opts;
      if (repeat.jobId !== SCHEDULE_STRIPE_CONNECT_ACCOUNTS_DISCONNECTED_NINETY_DAYS || repeat?.pattern !== SCHEDULE_JOB_REPEAT_PATTERN) return;
      await this.stripeConnectAccountModel.deleteMany({
        status: 'closed',
        closedAt: { $lte: moment().subtract(90, 'days').toDate() }
      });
    } catch (e) {
      this.logger.error(e.stack || e, { context: 'stripe-connect.job' });
    } finally {
      typeof done === 'function' && done();
    }
  }
}
