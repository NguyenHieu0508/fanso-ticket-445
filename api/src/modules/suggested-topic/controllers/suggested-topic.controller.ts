import {
  Controller, Injectable, UseGuards, Get, Post, HttpCode, HttpStatus
} from '@nestjs/common';
import { AuthGuard, RoleGuard } from 'src/modules/auth/guards';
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
    if (!user || !user._id) {
      return DataResponse.ok(null);
    }
    const result = await this.selectionService.getTopicForAthlete(user);
    return DataResponse.ok(result);
  }

  /**
   * Manually trigger notification job (Admin only)
   */
  @Post('/trigger-notifications')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard, RoleGuard)
  @Roles('admin', 'sub-admin')
  async triggerNotifications() {
    const jobId = await this.notificationJob.triggerNotificationJob();
    return DataResponse.ok({
      message: 'Notification job triggered successfully',
      jobId
    });
  }
}
