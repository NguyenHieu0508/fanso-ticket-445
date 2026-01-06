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
  Get,
  Query,
  Delete,
  Param,
  Put
} from '@nestjs/common';
import { RoleGuard } from 'src/modules/auth/guards';
import { DataResponse, PageableData } from 'src/kernel';
import { Roles } from 'src/modules/auth';
import { HubPageCreatePayload, HubPageSearchRequest } from 'src/modules/hub-page/payloads';
import { AdminHubPageService } from 'src/modules/hub-page/services';
import { HubPageDto } from 'src/modules/hub-page/dtos';

@Injectable()
@Controller('admin/hub-page')
export class AdminHubPageController {
  constructor(
    private readonly adminHubPageService: AdminHubPageService
  ) { }

  @Get('/')
  @UseGuards(RoleGuard)
  @Roles('admin', 'sub-admin')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getMyFeeds(
    @Query() query: HubPageSearchRequest
  ): Promise<DataResponse<PageableData<HubPageDto>>> {
    const data = await this.adminHubPageService.search(query);
    return DataResponse.ok(data);
  }

  @Post()
  @UseGuards(RoleGuard)
  @Roles('admin', 'sub-admin')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async create(
    @Body() payload: HubPageCreatePayload
  ): Promise<DataResponse<HubPageDto>> {
    const data = await this.adminHubPageService.create(payload);
    return DataResponse.ok(data);
  }

  @Get('/:id/view')
  @UseGuards(RoleGuard)
  @Roles('admin', 'sub-admin')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async details(
    @Param('id') id: string
  ): Promise<DataResponse<HubPageDto>> {
    const details = await this.adminHubPageService.findById(id);
    return DataResponse.ok(details);
  }

  @Put('/:id')
  @UseGuards(RoleGuard)
  @Roles('admin', 'sub-admin')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async updateFeed(
    @Param('id') id: string,
    @Body() payload: HubPageCreatePayload
  ): Promise<DataResponse<any>> {
    const data = await this.adminHubPageService.update(id, payload);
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
    const data = await this.adminHubPageService.delete(id);
    return DataResponse.ok(data);
  }
}
