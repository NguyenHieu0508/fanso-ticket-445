/* eslint-disable no-param-reassign */
import {
  Controller,
  Injectable,
  HttpCode,
  HttpStatus,
  Get,
  Param
} from '@nestjs/common';
import { DataResponse } from 'src/kernel';
import { HubPageDto } from 'src/modules/hub-page/dtos';
import { HubPageService } from 'src/modules/hub-page/services';

@Injectable()
@Controller('hub-page')
export class HubPageController {
  constructor(
    private readonly hubPageService: HubPageService
  ) { }

  @Get('/:slug/view')
  @HttpCode(HttpStatus.OK)
  async findBySlug(
    @Param('slug') slug: string
  ): Promise<DataResponse<HubPageDto>> {
    const details = await this.hubPageService.finBySlug(slug);
    return DataResponse.ok(details);
  }
}
