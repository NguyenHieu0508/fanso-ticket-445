import {
  Controller,
  HttpCode,
  HttpStatus,
  UseGuards,
  UsePipes,
  ValidationPipe,
  Get,
  Query
} from '@nestjs/common';
import { RoleGuard } from 'src/modules/auth/guards';
import { DataResponse, PageableData } from 'src/kernel';
import { Roles } from 'src/modules/auth';
import { ModerationService } from '../../moderation/services';
import { ModerationSearchRequest } from '../../moderation/payloads/moderation.payload';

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
  async getMyFeeds(
    @Query() query: ModerationSearchRequest
  ): Promise<DataResponse<PageableData<any>>> {
    const data = await this.moderationService.search(query, true);
    return DataResponse.ok(data);
  }
}
