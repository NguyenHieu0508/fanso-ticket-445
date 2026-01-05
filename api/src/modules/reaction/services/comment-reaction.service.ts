import { Injectable, OnModuleInit } from '@nestjs/common';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { CommentReaction } from 'src/modules/reaction/schemas';
import { CommentReactionDto } from 'src/modules/reaction/dtos';

@Injectable()
export class CommentReactionService implements OnModuleInit {
  constructor(
    @InjectModel(CommentReaction.name) private commentReactionModel: Model<CommentReaction>
  ) { }

  static reactionCache = [];

  onModuleInit() {
    this.syncCache();
  }

  public async syncCache() {
    const resp = await this.commentReactionModel.find()
      .sort({ order: -1 })
      .lean();
    CommentReactionService.reactionCache = resp;
  }

  public async getReactions(): Promise<CommentReactionDto[]> {
    if (CommentReactionService.reactionCache.length) {
      return CommentReactionService.reactionCache;
    }
    const resp = await this.commentReactionModel.find()
      .sort({ order: -1 })
      .lean();
    CommentReactionService.reactionCache = resp;
    return resp;
  }

  public async findOne(id): Promise<CommentReactionDto> {
    const commentReaction = await this.commentReactionModel.findById(id).lean();
    return commentReaction;
  }
}
