import {
  Injectable, Inject
} from '@nestjs/common';
import { Model } from 'mongoose';
import {
  QueueEventService,
  AgendaService,
  QueueService
} from 'src/kernel';
import { EVENT } from 'src/kernel/constants';
import { Job } from 'bullmq';
import { DBLoggerService } from 'src/modules/logger';
import { VideoDto } from '../dtos';
import { VIDEO_STATUS } from '../constants';
import { VideoModel } from '../models';
import { PERFORMER_VIDEO_MODEL_PROVIDER } from '../providers';

export const PERFORMER_COUNT_VIDEO_CHANNEL = 'PERFORMER_COUNT_VIDEO_CHANNEL';
const SCHEDULE_VIDEO_AGENDA = 'SCHEDULE_VIDEO_AGENDA';

/**
 * schedule time, need this flag to check in case
 */
const SCHEDULE_JOB_REPEAT_PATTERN = '*/5 * * * *'; // run job every 5m

@Injectable()
export class ScheduleVideosAgendaJob {
  constructor(
    @Inject(PERFORMER_VIDEO_MODEL_PROVIDER)
    private readonly PerformerVideoModel: Model<VideoModel>,
    private readonly queueEventService: QueueEventService,
    private readonly agenda: AgendaService,
    private readonly queueService: QueueService,
    private readonly logger: DBLoggerService

  ) {
    this.defineJobs();
  }

  private async addJobQueue() {
    await this.queueService.add(SCHEDULE_VIDEO_AGENDA, SCHEDULE_VIDEO_AGENDA, {
      jobOptions: {
        repeat: {
          pattern: SCHEDULE_JOB_REPEAT_PATTERN
        },
        jobId: SCHEDULE_VIDEO_AGENDA,
        removeOnComplete: true,
        removeOnFail: true
      },
      jobUnique: true
    });
  }

  private async defineJobs() {
    await this.addJobQueue();
    this.queueService.processWorker(SCHEDULE_VIDEO_AGENDA, this.handlerSchedule.bind(this));
  }

  private async handlerSchedule(job: Job, done: any) {
    // job.schedule('5 minutes', { skipImmediate: true });
    // await job.save();
    try {
      // compare with the same pattern, because if we change repeat patter, there are 2 jobs will be created and executed.
      if (!this.queueService.isInActiveQueueJob(job)) return;
      const {
        repeat
      } = job.opts;
      if (repeat.jobId !== SCHEDULE_VIDEO_AGENDA || repeat?.pattern !== SCHEDULE_JOB_REPEAT_PATTERN) return;

      const videos = await this.PerformerVideoModel.find({
        isSchedule: true,
        scheduledAt: { $lte: new Date() }
      }).lean();
      await videos.reduce(async (lp, video) => {
        await lp;
        const v = new VideoDto(video);
        await this.PerformerVideoModel.updateOne(
          {
            _id: v._id
          },
          {
            isSchedule: false,
            status: VIDEO_STATUS.ACTIVE,
            updatedAt: new Date()
          }
        );
        const oldStatus = video.status;
        await this.queueEventService.publish(
          PERFORMER_COUNT_VIDEO_CHANNEL,
          {
            channel: PERFORMER_COUNT_VIDEO_CHANNEL,
            eventName: EVENT.UPDATED,
            data: {
              ...v,
              oldStatus
            }
          }
        );
      }, Promise.resolve());
    } catch (e) {
      this.logger.error(e.stack || e, { context: 'scheduled-videos.job' });

      // job.schedule('20 seconds', { skipImmediate: true });
      // await job.save();
    } finally {
      typeof done === 'function' && done();
    }
  }
}
