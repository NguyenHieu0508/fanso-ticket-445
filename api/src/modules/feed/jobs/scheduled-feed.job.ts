import {
  Injectable, Inject
} from '@nestjs/common';
import { Model } from 'mongoose';
import {
  AgendaService, QueueEventService,
  QueueService
} from 'src/kernel';
import { EVENT, STATUS } from 'src/kernel/constants';
import { Job } from 'bullmq';
import { DBLoggerService } from 'src/modules/logger';
import { FeedDto } from '../dtos';
import {
  PERFORMER_FEED_CHANNEL, SCHEDULE_FEED_AGENDA
} from '../constants';
import { FeedModel } from '../models';
import { FEED_PROVIDER } from '../providers';

/**
 * schedule time, need this flag to check in case
 */
const SCHEDULE_JOB_REPEAT_PATTERN = '*/10 * * * *'; // run job every 10m

@Injectable()
export class ScheduledFeedAgendaJob {
  constructor(
    @Inject(FEED_PROVIDER)
    private readonly feedModel: Model<FeedModel>,
    private readonly queueEventService: QueueEventService,
    private readonly queueService: QueueService,
    private readonly agenda: AgendaService,
    private readonly logger: DBLoggerService
  ) {
    this.defineJobs();
  }

  private async addJobQueue() {
    await this.queueService.add(SCHEDULE_FEED_AGENDA, SCHEDULE_FEED_AGENDA, {
      jobOptions: {
        repeat: {
          pattern: SCHEDULE_JOB_REPEAT_PATTERN
        },
        jobId: SCHEDULE_FEED_AGENDA,
        removeOnComplete: true,
        removeOnFail: true
      },
      jobUnique: true
    });
  }

  private async defineJobs() {
    await this.addJobQueue();
    this.queueService.processWorker(SCHEDULE_FEED_AGENDA, this.scheduleFeed.bind(this));
  }

  private async scheduleFeed(job: Job, done: any) {
    // job.schedule('5 minutes', { skipImmediate: true });
    // await job.save();
    try {
      if (!this.queueService.isInActiveQueueJob(job)) return;
      const {
        repeat
      } = job.opts;
      if (repeat.jobId !== SCHEDULE_FEED_AGENDA || repeat?.pattern !== SCHEDULE_JOB_REPEAT_PATTERN) return;
      const feeds = await this.feedModel.find({
        isSchedule: true,
        scheduleAt: { $lte: new Date() }
      }).lean();
      await feeds.reduce(async (lp, feed) => {
        await lp;
        const v = new FeedDto(feed);
        await this.feedModel.updateOne(
          {
            _id: v._id
          },
          {
            isSchedule: false,
            status: STATUS.ACTIVE,
            updatedAt: new Date()
          }
        );
        const oldStatus = feed.status;
        return this.queueEventService.publish(
          PERFORMER_FEED_CHANNEL,
          {
            channel: PERFORMER_FEED_CHANNEL,
            eventName: EVENT.UPDATED,
            data: {
              ...v,
              status: STATUS.ACTIVE,
              oldStatus
            }
          }
        );
      }, Promise.resolve());
    } catch (e) {
      this.logger.error(e.stack || e, { context: 'schedule-feed.job' });
    } finally {
      typeof done === 'function' && done();
    }
  }
}
