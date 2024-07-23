import {
  Injectable, Inject,
  OnModuleInit
} from '@nestjs/common';
import { Model } from 'mongoose';
import {
  AgendaService, QueueEventService,
  QueueService
} from 'src/kernel';
import { EVENT } from 'src/kernel/constants';
import { Job } from 'bullmq';
import { DBLoggerService } from 'src/modules/logger';
import {
  SUBSCRIPTION_STATS_JOB, SUBSCRIPTION_STATUS, COUNT_SUBSCRIPTION_STATS_CHANNEL
} from '../constants';
import { SUBSCRIPTION_MODEL_PROVIDER } from '../providers/subscription.provider';
import { SubscriptionModel } from '../models/subscription.model';

/**
 * schedule time, need this flag to check in case
 */
const SCHEDULE_JOB_REPEAT_PATTERN = '0 * * * *'; // run job every hour

@Injectable()
export class CountSubscriptionStatsJob implements OnModuleInit {
  constructor(
    @Inject(SUBSCRIPTION_MODEL_PROVIDER)
    private readonly subscriptionModel: Model<SubscriptionModel>,
    private readonly agenda: AgendaService,
    private readonly queueEventService: QueueEventService,
    private readonly queueService: QueueService,
    private readonly logger: DBLoggerService
  ) {
  }

  onModuleInit() {
    this.defineJobs();
  }

  private async addJobQueue() {
    await this.queueService.add(SUBSCRIPTION_STATS_JOB, SUBSCRIPTION_STATS_JOB, {
      jobOptions: {
        repeat: {
          pattern: SCHEDULE_JOB_REPEAT_PATTERN
        },
        jobId: SUBSCRIPTION_STATS_JOB,
        removeOnComplete: true,
        removeOnFail: true
      },
      jobUnique: true
    });
  }

  private async defineJobs() {
    await this.addJobQueue();
    this.queueService.processWorker(SUBSCRIPTION_STATS_JOB, this.handleJob.bind(this));
  }

  private async handleJob(job: Job, done: any) {
    try {
      if (!this.queueService.isInActiveQueueJob(job)) return;
      const {
        repeat
      } = job.opts;
      if (repeat.jobId !== SUBSCRIPTION_STATS_JOB || repeat?.pattern !== SCHEDULE_JOB_REPEAT_PATTERN) return;

      const subscriptions = await this.subscriptionModel.find({
        status: SUBSCRIPTION_STATUS.DEACTIVATED
      }).lean().sort('createdAt');
      await subscriptions.reduce(async (lp, subscription) => {
        await lp;
        await this.queueEventService.publish(
          COUNT_SUBSCRIPTION_STATS_CHANNEL,
          {
            channel: COUNT_SUBSCRIPTION_STATS_CHANNEL,
            eventName: EVENT.UPDATED,
            data: subscription
          }
        );
      }, Promise.resolve());
    } catch (e) {
      this.logger.error(e.stack || e, { context: 'count-subscription-stats.job' });
    } finally {
      typeof done === 'function' && done();
    }
  }
}
