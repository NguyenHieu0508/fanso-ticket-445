/* eslint-disable no-param-reassign */
import {
  Controller,
  Injectable,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe,
  UseGuards,
  Get,
  Query,
  Post
} from '@nestjs/common';
import { RoleGuard } from 'src/modules/auth/guards';
import { DataResponse, PageableData } from 'src/kernel';
import { Roles } from 'src/modules/auth';
import { LeadFormSearchRequest } from '../payloads';
import { LeadFormDto } from '../dtos';
import { AdminLeadFormService } from '../services';

@Injectable()
@Controller('admin/lead-form')
export class AdminLeadFormController {
  constructor(
    private readonly adminLeadFormService: AdminLeadFormService
  ) { }

  @Get('/')
  @UseGuards(RoleGuard)
  @Roles('admin', 'sub-admin')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getAllLeadData(
    @Query() query: LeadFormSearchRequest
  ): Promise<DataResponse<PageableData<LeadFormDto>>> {
    const data = await this.adminLeadFormService.search(query);
    return DataResponse.ok(data);
  }

  @Post('/event')
  @UseGuards(RoleGuard)
  @Roles('admin', 'sub-admin')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getMyFeeds(
    @Query() query: LeadFormSearchRequest
  ): Promise<DataResponse<PageableData<LeadFormDto>>> {
    const data = await this.adminLeadFormService.search(query);
    return DataResponse.ok(data);
  }
}
