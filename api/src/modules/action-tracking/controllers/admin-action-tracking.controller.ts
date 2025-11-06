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
import { DataResponse } from 'src/kernel';
import { Roles } from 'src/modules/auth';
import { AdminActionTrackingService } from '../services';
import { ActionTrackingSearchRequestPayload } from '../payloads';

@Controller('admin/action-tracking')
export class AdminActionTrackingController {
  constructor(
    private readonly adminActionTrackingService: AdminActionTrackingService
  ) { }

  @Get('/')
  @UseGuards(RoleGuard)
  @Roles('admin', 'sub-admin')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async search(
    @Query() query: ActionTrackingSearchRequestPayload
  ) {
    const data = await this.adminActionTrackingService.search(query);
    return DataResponse.ok(data);
  }
}
