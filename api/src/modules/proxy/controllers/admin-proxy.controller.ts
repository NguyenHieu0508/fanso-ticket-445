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
import { ProxyCreatePayload, ProxySearchRequest } from 'src/modules/proxy/payloads';
import { AdminProxyService } from 'src/modules/proxy/services';
import { ProxyDto } from 'src/modules/proxy/dtos';

@Injectable()
@Controller('admin/proxy')
export class AdminProxyController {
  constructor(
    private readonly adminProxyService: AdminProxyService
  ) { }

  @Get('/')
  @UseGuards(RoleGuard)
  @Roles('admin', 'sub-admin')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getMyFeeds(
    @Query() query: ProxySearchRequest
  ): Promise<DataResponse<PageableData<ProxyDto>>> {
    const data = await this.adminProxyService.search(query);
    return DataResponse.ok(data);
  }

  @Post()
  @UseGuards(RoleGuard)
  @Roles('admin', 'sub-admin')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async create(
    @Body() payload: ProxyCreatePayload
  ): Promise<DataResponse<ProxyDto>> {
    const data = await this.adminProxyService.create(payload);
    return DataResponse.ok(data);
  }

  @Get('/:id/view')
  @UseGuards(RoleGuard)
  @Roles('admin', 'sub-admin')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async details(
    @Param('id') id: string
  ): Promise<DataResponse<ProxyDto>> {
    const details = await this.adminProxyService.findById(id);
    return DataResponse.ok(details);
  }

  @Put('/:id')
  @UseGuards(RoleGuard)
  @Roles('admin', 'sub-admin')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async updateFeed(
    @Param('id') id: string,
    @Body() payload: ProxyCreatePayload
  ): Promise<DataResponse<any>> {
    const data = await this.adminProxyService.update(id, payload);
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
    const data = await this.adminProxyService.delete(id);
    return DataResponse.ok(data);
  }
}
