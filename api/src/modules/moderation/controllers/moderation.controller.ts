import {
  Controller,
  Param,
  HttpCode,
  HttpStatus,
  UseGuards,
  UsePipes,
  ValidationPipe,
  Body,
  Put
} from '@nestjs/common';
import { RoleGuard } from 'src/modules/auth/guards';
import { DataResponse } from 'src/kernel';
import { CurrentUser, Roles } from 'src/modules/auth';
import { ModerationService } from 'src/modules/moderation/services/moderation.service';
import { UpdateModerationPayload } from 'src/modules/moderation/payloads/moderation.payload';
import { UserDto } from 'src/modules/user/dtos';

@Controller('moderation')
export class ModerationController {
  constructor(
    private readonly moderationService: ModerationService
  ) { }

  @Put('team/feed/:feedId')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async updateTeamFeedStatus(
    @Param('feedId') feedId: string,
    @Body() payload: UpdateModerationPayload,
    @CurrentUser() user: UserDto
  ) {
    const data = await this.moderationService.updateTeamFeedStatus(feedId, payload, user);
    return DataResponse.ok(data);
  }
}
