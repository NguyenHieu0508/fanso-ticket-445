import {
  Controller,
  Injectable,
  UseGuards,
  Body,
  Post,
  HttpCode,
  HttpStatus,
  Put,
  Param,
  Delete,
  Get,
  Query,
  ValidationPipe,
  UsePipes
} from '@nestjs/common';
import { RoleGuard } from 'src/modules/auth/guards';
import { DataResponse } from 'src/kernel';
import { Roles } from 'src/modules/auth';
import { SuggestedTopicService } from '../services';
import {
  CreateSuggestedTopicPayload,
  UpdateSuggestedTopicPayload,
  SearchSuggestedTopicPayload
} from '../payloads';

@Injectable()
@Controller('admin/suggested-topics')
export class AdminSuggestedTopicController {
  constructor(
    private readonly suggestedTopicService: SuggestedTopicService
  ) { }

  @Post()
  @HttpCode(HttpStatus.OK)
  @Roles('admin', 'sub-admin')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async create(@Body() payload: CreateSuggestedTopicPayload) {
    const topic = await this.suggestedTopicService.create(payload);
    return DataResponse.ok(topic);
  }

  @Put('/:id')
  @HttpCode(HttpStatus.OK)
  @Roles('admin', 'sub-admin')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async update(
    @Param('id') id: string,
    @Body() payload: UpdateSuggestedTopicPayload
  ) {
    const topic = await this.suggestedTopicService.update(id, payload);
    return DataResponse.ok(topic);
  }

  @Delete('/:id')
  @HttpCode(HttpStatus.OK)
  @Roles('admin', 'sub-admin')
  @UseGuards(RoleGuard)
  async delete(@Param('id') id: string) {
    await this.suggestedTopicService.delete(id);
    return DataResponse.ok({ deleted: true });
  }

  @Get('/search')
  @HttpCode(HttpStatus.OK)
  @Roles('admin', 'sub-admin')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async search(@Query() query: SearchSuggestedTopicPayload) {
    const result = await this.suggestedTopicService.search(query);
    return DataResponse.ok(result);
  }

  @Get('/:id')
  @HttpCode(HttpStatus.OK)
  @Roles('admin', 'sub-admin')
  @UseGuards(RoleGuard)
  async findById(@Param('id') id: string) {
    const topic = await this.suggestedTopicService.findById(id);
    return DataResponse.ok(topic);
  }
}
