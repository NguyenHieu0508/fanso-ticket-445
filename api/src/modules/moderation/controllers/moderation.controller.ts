import {
  Controller,
  Param,
  HttpCode,
  HttpStatus,
  HttpException,
  UseGuards,
  UsePipes,
  ValidationPipe,
  Body,
  Put,
  Post
} from '@nestjs/common';
import { RoleGuard } from 'src/modules/auth/guards';
import { DataResponse } from 'src/kernel';
import { CurrentUser, Roles } from 'src/modules/auth';
import { UpdateModerationPayload } from 'src/modules/moderation/payloads/moderation.payload';
import { UserDto } from 'src/modules/user/dtos';
import { ModerationService, SightengineService } from 'src/modules/moderation/services';
import { SettingService } from 'src/modules/settings';
import { timingSafeEqual } from 'crypto';
import { SETTING_KEYS } from 'src/modules/settings/constants';

@Controller('moderation')
export class ModerationController {
  constructor(
    private readonly moderationService: ModerationService,
    private readonly sightengineService: SightengineService
  ) { }

  @Put('team/feed/:feedId')
  @HttpCode(HttpStatus.OK)
  @Roles('performer', 'admin', 'sub-admin')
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

  @Put('team/comment/:commentId')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async updateTeamPostStatus(
    @Param('commentId') commentId: string,
    @Body() payload: UpdateModerationPayload,
    @CurrentUser() user: UserDto
  ) {
    const data = await this.moderationService.updateTeamPostStatus(commentId, payload, user);
    return DataResponse.ok(data);
  }

  @Post('/sightengine/callhook')
  @HttpCode(HttpStatus.OK)
  async sightengineCallhook(
    @Body() payload: any
  ): Promise<any> {
    /*
     - Signature verification is temporarily hidden because signatures are not being sent in the headers
     - We are in contact with Sightengine support
    */

    // const secret = SettingService.getValueByKey(SETTING_KEYS.SIGHTENGINE_WEBHOOK_SECRET);
    // if (!secret || !payload.secret) {
    //   throw new HttpException('Unauthorized', HttpStatus.UNAUTHORIZED);
    // }
    // const payloadBuf = new Uint8Array(Buffer.from(String(payload.secret)));
    // const secretBuf = new Uint8Array(Buffer.from(String(secret)));
    // if (payloadBuf.length !== secretBuf.length || !timingSafeEqual(payloadBuf, secretBuf)) {
    //   throw new HttpException('Unauthorized', HttpStatus.UNAUTHORIZED);
    // }
    await this.sightengineService.callHook(payload);
    return DataResponse.ok(true);
  }
}
