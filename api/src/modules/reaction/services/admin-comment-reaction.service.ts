import { forwardRef, Inject, Injectable } from '@nestjs/common';
import { Model } from 'mongoose';
import { EntityNotFoundException, PageableData } from 'src/kernel';
import { InjectModel } from '@nestjs/mongoose';
import { CommentReaction } from 'src/modules/reaction/schemas';
import { CommentReactionDto } from 'src/modules/reaction/dtos';
import { toObjectId } from 'src/kernel/helpers/string.helper';
import { CommentService } from 'src/modules/comment/services/comment.service';
import {
  CommentReactionCreatePayload,
  CommentReactionSearchRequest
} from '../payloads';
import { CommentReactionService } from './index';

@Injectable()
export class AdminCommentReactionService {
  constructor(
    @InjectModel(CommentReaction.name) private commentReactionModel: Model<CommentReaction>,
    @Inject(forwardRef(() => CommentReactionService))
    private readonly commentReactionService: CommentReactionService,
    private readonly commentService: CommentService
  ) { }

  public async search(
    req: CommentReactionSearchRequest
  ): Promise<PageableData<CommentReactionDto>> {
    const query = {} as any;

    let sort = {
      order: -1
    } as any;

    if (req.sort && req.sortBy) {
      sort = {
        [req.sortBy]: req.sort
      };
    }
    const [data, total] = await Promise.all([
      this.commentReactionModel
        .find(query)
        .sort(sort)
        .lean()
        .limit(req.limit)
        .skip(req.offset),
      this.commentReactionModel.countDocuments(query)
    ]);

    return {
      data,
      total
    };
  }

  public async create(payload: CommentReactionCreatePayload): Promise<CommentReactionDto> {
    const data = {
      ...payload,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    const commentReaction = await this.commentReactionModel.create(data);
    await this.commentReactionService.syncCache();
    return commentReaction;
  }

  public async findOne(id): Promise<CommentReactionDto> {
    const commentReaction = await this.commentReactionModel.findById(id);
    if (!commentReaction) throw new EntityNotFoundException();
    return commentReaction;
  }

  public async update(id: string, payload: CommentReactionCreatePayload): Promise<any> {
    const commentReaction = await this.commentReactionModel.findById(id);
    if (!commentReaction) throw new EntityNotFoundException();
    const data = {
      ...payload,
      updatedAt: new Date()
    };
    const newData = await this.commentReactionModel.updateOne({ _id: id }, data);
    await this.commentReactionService.syncCache();
    return newData;
  }

  public async delete(id: string) {
    const commentReaction = await this.commentReactionModel.findById(toObjectId(id));
    if (!commentReaction) throw new EntityNotFoundException();
    await Promise.all([
      this.commentReactionModel.findByIdAndDelete(commentReaction._id),
      this.commentService.deleteMany({ commentReactionId: commentReaction._id })
    ]);
    await this.commentReactionService.syncCache();
    return { success: true };
  }
}
