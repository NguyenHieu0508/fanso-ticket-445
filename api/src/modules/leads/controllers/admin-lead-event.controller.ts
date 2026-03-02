/* eslint-disable no-param-reassign */
import {
  Controller,
  Injectable,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe,
  UseGuards,
  Post,
  Body,
  Delete,
  Param,
  Get,
  Query
} from '@nestjs/common';
import { RoleGuard } from 'src/modules/auth/guards';
import { DataResponse, PageableData } from 'src/kernel';
import { Roles } from 'src/modules/auth';
import { LeadEventCreatePayload, LeadEventSearchRequest } from '../payloads';
import { LeadEventDto } from '../dtos';
import { AdminLeadEventService } from '../services';

@Injectable()
@Controller('admin/lead-event')
export class AdminLeadEventController {
  constructor(
    private readonly adminLeadEventService: AdminLeadEventService
  ) { }

  @Get('/')
  @UseGuards(RoleGuard)
  @Roles('admin', 'sub-admin')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getAllLeadData(
    @Query() query: LeadEventSearchRequest
  ): Promise<DataResponse<PageableData<LeadEventDto>>> {
    const data = await this.adminLeadEventService.search(query);
    return DataResponse.ok(data);
  }

  @Post('/')
  @UseGuards(RoleGuard)
  @Roles('admin', 'sub-admin')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async createLeadEvent(
    @Body() payload: LeadEventCreatePayload
  ): Promise<DataResponse<LeadEventDto>> {
    const data = await this.adminLeadEventService.create(payload);
    return DataResponse.ok(data);
  }

  @Delete('/:id')
  @UseGuards(RoleGuard)
  @Roles('admin', 'sub-admin')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async delete(
    @Param('id') id: string
  ): Promise<DataResponse<any>> {
    const data = await this.adminLeadEventService.deleteById(id);
    return DataResponse.ok(data);
  }
}
