import {
  Controller,
  HttpCode,
  HttpStatus,
  UseGuards,
  UsePipes,
  ValidationPipe,
  Get,
  Query,
  Put,
  Param,
  Body
} from '@nestjs/common';
import { RoleGuard } from 'src/modules/auth/guards';
import { DataResponse, PageableData } from 'src/kernel';
import { CurrentUser, Roles } from 'src/modules/auth';
import { UserDto } from 'src/modules/user/dtos';
import { ModerationService } from '../../moderation/services';
import { ModerationSearchRequest, UpdateModerationPayload } from '../../moderation/payloads/moderation.payload';

@Controller('admin/moderation')
export class AdminModerationController {
  constructor(
    private readonly moderationService: ModerationService
  ) { }

  @Get('/')
  @UseGuards(RoleGuard)
  @Roles('admin', 'sub-admin')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getAllModeration(
    @Query() query: ModerationSearchRequest
  ): Promise<DataResponse<PageableData<any>>> {
    const data = await this.moderationService.search(query);
    return DataResponse.ok(data);
  }

  @Put(':moderationId')
  @HttpCode(HttpStatus.OK)
  @Roles('admin', 'sub-admin')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async adminUpdateStatus(
    @Param('moderationId') moderationId: string,
    @Body() payload: UpdateModerationPayload,
    @CurrentUser() user: UserDto
  ) {
    const data = await this.moderationService.updateStatus(moderationId, payload, user);
    return DataResponse.ok(data);
  }
}
