/* eslint-disable no-param-reassign */
import {
  Controller,
  Injectable,
  HttpCode,
  HttpStatus,
  Param,
  Get
} from '@nestjs/common';
import { DataResponse } from 'src/kernel';
import { LeadEventDto } from '../dtos';
import { LeadEventService } from '../services';

@Injectable()
@Controller('/lead-event')
export class LeadEventController {
  constructor(
    private readonly leadEventService: LeadEventService
  ) { }

  @Get('/:slug')
  @HttpCode(HttpStatus.OK)
  async getEventBySlug(
    @Param('slug') slug: string
  ): Promise<DataResponse<LeadEventDto>> {
    const data = await this.leadEventService.findBySlug(slug);
    return DataResponse.ok(data);
  }
}
