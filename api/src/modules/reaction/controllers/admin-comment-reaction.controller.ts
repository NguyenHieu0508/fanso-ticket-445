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
import { AdminCommentReactionService } from 'src/modules/reaction/services';
import { CommentReactionDto } from 'src/modules/reaction/dtos';
import { CommentReactionCreatePayload, CommentReactionSearchRequest } from '../payloads';

@Injectable()
@Controller('admin/comment-reaction')
export class AdminCommentReactionController {
  constructor(
    private readonly adminCommentReactionService: AdminCommentReactionService
  ) { }

  @Get('/')
  @UseGuards(RoleGuard)
  @Roles('admin', 'sub-admin')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getMyFeeds(
    @Query() query: CommentReactionSearchRequest
  ): Promise<DataResponse<PageableData<CommentReactionDto>>> {
    const data = await this.adminCommentReactionService.search(query);
    return DataResponse.ok(data);
  }

  @Post()
  @UseGuards(RoleGuard)
  @Roles('admin', 'sub-admin')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async create(
    @Body() payload: CommentReactionCreatePayload
  ): Promise<DataResponse<CommentReactionDto>> {
    const data = await this.adminCommentReactionService.create(payload);
    return DataResponse.ok(data);
  }

  @Get('/:id/view')
  @UseGuards(RoleGuard)
  @Roles('admin', 'sub-admin')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async details(
    @Param('id') id: string
  ): Promise<DataResponse<CommentReactionDto>> {
    const details = await this.adminCommentReactionService.findOne(id);
    return DataResponse.ok(details);
  }

  @Put('/:id')
  @UseGuards(RoleGuard)
  @Roles('admin', 'sub-admin')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async updateFeed(
    @Param('id') id: string,
    @Body() payload: CommentReactionCreatePayload
  ): Promise<DataResponse<any>> {
    const data = await this.adminCommentReactionService.update(id, payload);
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
    const data = await this.adminCommentReactionService.delete(id);
    return DataResponse.ok(data);
  }
}
