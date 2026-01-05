/* eslint-disable no-param-reassign */
import {
  Controller,
  Injectable,
  HttpCode,
  HttpStatus,
  Get
} from '@nestjs/common';
import { DataResponse } from 'src/kernel';
import { CommentReactionService } from 'src/modules/reaction/services';

@Injectable()
@Controller('comment-reaction')
export class CommentReactionController {
  constructor(
    private readonly commentReactionService: CommentReactionService
  ) { }

  @Get('/')
  @HttpCode(HttpStatus.OK)
  async getReactions() {
    const data = await this.commentReactionService.getReactions();
    return DataResponse.ok(data);
  }
}
