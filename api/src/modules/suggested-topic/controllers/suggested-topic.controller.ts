import { Controller, Injectable, UseGuards, Get, Post, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthGuard } from 'src/modules/auth/guards';
import { DataResponse } from 'src/kernel';
import { CurrentUser, Roles } from 'src/modules/auth';
import { PerformerDto } from 'src/modules/performer/dtos';
import { SuggestedTopicSelectionService } from '../services';
import { SuggestedTopicNotificationJob } from '../jobs';

@Injectable()
@Controller('suggested-topics')
export class SuggestedTopicController {
  constructor(
    private readonly selectionService: SuggestedTopicSelectionService,
    private readonly notificationJob: SuggestedTopicNotificationJob
  ) { }

  @Get('/today')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard)
  @Roles('performer')
  async getTodayTopic(@CurrentUser() user: PerformerDto) {
    // Check if user is a performer by checking if they have performer-specific properties
    if (!user || !user._id) {
      return DataResponse.ok(null);
    }
    const result = await this.selectionService.getTopicForAthlete(user);
    return DataResponse.ok(result);
  }

  /**
   * Manually trigger notification job
   * Job will execute after 20 seconds delay
   * TODO: Add admin guard for production
   */
  @Post('/trigger-notifications')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard)
  @Roles('performer')
  async triggerNotifications() {
    const jobId = await this.notificationJob.triggerNotificationJob();
    return DataResponse.ok({
      message: 'Notification job triggered successfully',
      jobId,
      executeIn: '20 seconds'
    });
  }
}
