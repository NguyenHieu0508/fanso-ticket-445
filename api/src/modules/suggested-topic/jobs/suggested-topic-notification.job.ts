import { Injectable, Inject, forwardRef, OnModuleInit, Logger } from '@nestjs/common';
import { Model, Types } from 'mongoose';
import { Job } from 'bullmq';
import { QueueService } from 'src/kernel';
import { PushNotificationService } from 'src/modules/push-notification';
import { PerformerDto } from 'src/modules/performer/dtos';
import { PERFORMER_MODEL_PROVIDER } from 'src/modules/performer/providers';
import { PerformerModel } from 'src/modules/performer/models';
import { DBLoggerService } from 'src/modules/logger';
import {
  SUGGESTED_TOPIC_NOTIFICATION_QUEUE,
  SUGGESTED_TOPIC_NOTIFICATION_JOB,
  SUGGESTED_TOPIC_PROCESS_USER_JOB
} from 'src/modules/suggested-topic/constants';
import { SuggestedTopicSelectionService } from 'src/modules/suggested-topic/services';

/**
 * Batch size for fetching performers (cursor pagination)
 */
const BATCH_SIZE = 500;

/**
 * Worker concurrency: 20 concurrent jobs
 */
const WORKER_CONCURRENCY = 20;

/**
 * Rate limiter: max 100 jobs per 1000ms
 */
const RATE_LIMIT_MAX = 100;
const RATE_LIMIT_DURATION = 1000;

@Injectable()
export class SuggestedTopicNotificationJob implements OnModuleInit {
  private readonly logger = new Logger(SuggestedTopicNotificationJob.name);

  constructor(
    @Inject(forwardRef(() => PERFORMER_MODEL_PROVIDER))
    private readonly performerModel: Model<PerformerModel>,
    private readonly queueService: QueueService,
    private readonly selectionService: SuggestedTopicSelectionService,
    @Inject(forwardRef(() => PushNotificationService))
    private readonly pushNotificationService: PushNotificationService,
    private readonly dbLogger: DBLoggerService
  ) { }

  onModuleInit() {
    this.defineWorkers();
  }

  /**
   * Setup workers only (no auto-scheduled job)
   * Manual trigger via triggerNotificationJob()
   */
  private defineWorkers() {
    // 1. Process the main dispatcher job
    this.queueService.processWorker(
      SUGGESTED_TOPIC_NOTIFICATION_QUEUE,
      this.handleDispatcherJob.bind(this),
      { concurrency: 1 } // Dispatcher runs with single concurrency
    );

    // 2. Process individual user notification jobs
    this.queueService.processWorker(
      SUGGESTED_TOPIC_PROCESS_USER_JOB,
      this.handleProcessUserJob.bind(this),
      {
        concurrency: WORKER_CONCURRENCY, // 20 concurrent jobs
        limiter: {
          max: RATE_LIMIT_MAX, // 100 jobs
          duration: RATE_LIMIT_DURATION // per 1000ms
        }
      }
    );
  }

  /**
   * Manually trigger the notification job
   * Job will execute immediately (no delay)
   * @returns jobId
   */
  public async triggerNotificationJob(): Promise<string> {
    const jobId = `manual-${Date.now()}`;
    const triggeredAt = new Date().toISOString();

    this.logger.log(`[TRIGGER] Job triggered at ${triggeredAt}, jobId: ${jobId}`);

    await this.queueService.add(
      SUGGESTED_TOPIC_NOTIFICATION_QUEUE,
      SUGGESTED_TOPIC_NOTIFICATION_JOB,
      {
        data: { triggeredAt, manual: true },
        jobOptions: {
          jobId,
          removeOnComplete: true,
          removeOnFail: {
            age: 3600,
            count: 10
          }
        }
      }
    );

    return jobId;
  }

  /**
   * Dispatcher job: Uses cursor to fetch performers in batches
   * and creates individual jobs for each performer
   */
  private async handleDispatcherJob() {
    const startTime = Date.now();
    this.logger.log(`[DISPATCHER] Started at ${new Date().toISOString()}`);

    try {
      let lastId: Types.ObjectId | null = null;
      let hasMore = true;
      let totalProcessed = 0;
      let batchCount = 0;

      // Cursor-based pagination loop
      while (hasMore) {
        const batchStartTime = Date.now();
        const query: any = {
          $or: [
            { teamIds: { $exists: true, $not: { $size: 0 } } },
            { teamManageIds: { $exists: true, $not: { $size: 0 } } }
          ],
          status: 'active'
        };

        // Cursor: fetch records after lastId
        if (lastId) {
          query._id = { $gt: lastId };
        }

        // Query only _id field, sorted by _id for cursor pagination
        // eslint-disable-next-line no-await-in-loop
        const performers = await this.performerModel
          .find(query)
          .select('_id')
          .sort({ _id: 1 })
          .limit(BATCH_SIZE)
          .lean();

        if (!performers.length) {
          hasMore = false;
        } else {
          batchCount += 1;
          // Add individual jobs to the user processing queue
          // eslint-disable-next-line no-await-in-loop
          await this.queueService.addBulk(
            SUGGESTED_TOPIC_PROCESS_USER_JOB,
            performers.map((performer) => ({
              name: SUGGESTED_TOPIC_PROCESS_USER_JOB,
              data: { performerId: performer._id.toString() },
              opts: {
                removeOnComplete: true,
                removeOnFail: {
                  age: 3600, // Keep failed jobs for 1 hour
                  count: 100
                }
              }
            }))
          );

          totalProcessed += performers.length;
          const batchTime = Date.now() - batchStartTime;
          this.logger.log(
            `[DISPATCHER] Batch ${batchCount}: ${performers.length} jobs queued in ${batchTime}ms`
          );

          lastId = performers[performers.length - 1]._id;

          // If we got less than BATCH_SIZE, we've reached the end
          if (performers.length < BATCH_SIZE) {
            hasMore = false;
          }
        }
      }

      const totalTime = Date.now() - startTime;
      this.logger.log(
        `[DISPATCHER] Completed: ${totalProcessed} jobs in ${batchCount} batches, total time: ${totalTime}ms`
      );
    } catch (error) {
      const totalTime = Date.now() - startTime;
      this.logger.error(`[DISPATCHER] Failed after ${totalTime}ms: ${error.message}`);
      this.dbLogger.error(error.stack || error, {
        context: 'suggested-topic-notification.job:dispatcher'
      });
      throw error;
    }
  }

  /**
   * Process individual user job: Get topic for performer and send push notification
   */
  private async handleProcessUserJob(job: Job) {
    const startTime = Date.now();
    try {
      const { performerId } = job.data;

      if (!performerId) {
        return;
      }

      // Fetch full performer data
      const performer = await this.performerModel.findById(performerId).lean();

      if (!performer) {
        this.logger.warn(`[USER] Performer not found: ${performerId}`);
        return;
      }

      // Convert to DTO for selection service
      const performerDto = new PerformerDto(performer);

      // Get topic for this athlete
      const topicResult = await this.selectionService.getTopicForAthlete(performerDto);

      if (!topicResult) {
        this.logger.log(`[USER] No topic for: ${performerId} (${Date.now() - startTime}ms)`);
        return;
      }

      // Send push notification
      await this.pushNotificationService.sendToUser(performerId, {
        title: '💡 Topic of the Day',
        body: topicResult.prompt,
        link: '/athlete/my-post/create',
        data: {
          type: 'suggested_topic',
          topicId: topicResult.topicId
        }
      });

      const totalTime = Date.now() - startTime;
      this.logger.log(`[USER] ✅ SUCCESS: Sent to ${performerId} in ${totalTime}ms`);
    } catch (error) {
      const totalTime = Date.now() - startTime;
      this.logger.error(
        `[USER] Failed ${job.data?.performerId} after ${totalTime}ms: ${error.message}`
      );
      this.dbLogger.error(error.stack || error, {
        context: 'suggested-topic-notification.job:processUser',
        performerId: job.data?.performerId
      });
      throw error; // Re-throw to trigger retry
    }
  }
}
