import {
  Controller,
  Injectable,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe,
  Get,
  Query,
  Param,
  UseGuards,
  Put,
  Body,
  Delete
} from '@nestjs/common';
import { DataResponse, PageableData, SearchRequest } from 'src/kernel';
import { Roles } from 'src/modules/auth';
import { RoleGuard } from 'src/modules/auth/guards';
import { OtherSchoolPayload } from 'src/modules/performer/payloads';
import { SchoolService } from '../services';
import { OtherSchoolDto } from '../dtos';

@Injectable()
@Controller('admin/other-school')
export class AdminOtherSchoolController {
  constructor(
    private readonly schoolService: SchoolService
  ) { }

  @Get('/')
  @Roles('admin', 'sub-admin')
  @UseGuards(RoleGuard)
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getList(
    @Query() req: SearchRequest
  ): Promise<DataResponse<PageableData<OtherSchoolDto>>> {
    const list = await this.schoolService.search(req);
    return DataResponse.ok(list);
  }

  @Put('/:id')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async details(
    @Param('id') id: string,
    @Body() payload: OtherSchoolPayload
  ): Promise<DataResponse<any>> {
    const data = await this.schoolService.updateStatus(id, payload);
    return DataResponse.ok(data);
  }

  @Delete('/:id')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  @UseGuards(RoleGuard)
  @Roles('admin', 'sub-admin')
  async delete(
    @Param('id') id: string
  ): Promise<DataResponse<any>> {
    const data = await this.schoolService.deleteById(id);
    return DataResponse.ok(data);
  }
}
