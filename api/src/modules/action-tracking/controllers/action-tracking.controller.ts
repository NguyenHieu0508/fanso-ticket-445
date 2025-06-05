import {
  Controller,
  HttpCode,
  HttpStatus,
  UseGuards,
  UsePipes,
  ValidationPipe,
  Body,
  Post
} from '@nestjs/common';
import { LoadUser } from 'src/modules/auth/guards';
import { DataResponse } from 'src/kernel';
import { ActionTrackingService } from '../services';
import { CreateActionTrackingPayload } from '../payloads';

@Controller('action-tracking')
export class ActionTrackingController {
  constructor(
    private readonly actionTrackingService: ActionTrackingService
  ) { }

  @Post()
  @HttpCode(HttpStatus.OK)
  @UseGuards(LoadUser)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async create(
    @Body() payload: CreateActionTrackingPayload
  ) {
    const data = await this.actionTrackingService.create(payload);
    return DataResponse.ok(data);
  }
}
