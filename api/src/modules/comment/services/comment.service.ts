/* eslint-disable no-param-reassign */
import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { Model, Types } from 'mongoose';
import {
  EntityNotFoundException,
  ForbiddenException,
  PageableData,
  QueueEventService
} from 'src/kernel';
import { EVENT } from 'src/kernel/constants';
import { FeedService } from 'src/modules/feed/services';
import { MailerService } from 'src/modules/mailer';
import { VideoService } from 'src/modules/performer-assets/services';
import { PerformerDto } from 'src/modules/performer/dtos';
import { CommentReactionService, ReactionService } from 'src/modules/reaction/services';
import { flattenDeep } from 'lodash';
import { SettingService } from 'src/modules/settings/services';
import { SETTING_KEYS } from 'src/modules/settings/constants';
import { PerformerService } from '../../performer/services';
import { UserDto } from '../../user/dtos';
import { UserService } from '../../user/services';
import { TeamService } from '../../team/services';
import { ModerationService } from '../../moderation/services';
import { COMMENT_CHANNEL, OBJECT_TYPE } from '../contants';
import { CommentDto } from '../dtos/comment.dto';
import { CommentModel } from '../models/comment.model';
import { CommentCreatePayload, CommentEditPayload, CommentSearchRequestPayload } from '../payloads';
import { COMMENT_MODEL_PROVIDER } from '../providers/comment.provider';

@Injectable()
export class CommentService {
  constructor(
    @Inject(forwardRef(() => VideoService))
    private readonly videoService: VideoService,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @Inject(forwardRef(() => FeedService))
    private readonly feedService: FeedService,
    @Inject(COMMENT_MODEL_PROVIDER)
    private readonly commentModel: Model<CommentModel>,
    private readonly queueEventService: QueueEventService,
    private readonly reactionService: ReactionService,
    private readonly mailerService: MailerService,
    @Inject(forwardRef(() => TeamService))
    private readonly teamService: TeamService,
    @Inject(forwardRef(() => ModerationService))
    private readonly moderationService: ModerationService,
    @Inject(forwardRef(() => CommentReactionService))
    private readonly commentReactionService: CommentReactionService
  ) { }

  public async increaseComment(commentId, num = 1) {
    await this.commentModel.updateOne({ _id: commentId }, { $inc: { totalReply: num } });
  }

  public async create(data: CommentCreatePayload, user: UserDto): Promise<CommentDto> {
    const comment = { ...data } as any;
    comment.createdBy = user._id;
    comment.createdAt = new Date();
    comment.updatedAt = new Date();

    let resp;
    let link = '#';
    let canModerate = false;
    let moderation = null;
    switch (comment.objectType) {
      case OBJECT_TYPE.FEED: {
        // eslint-disable-next-line no-case-declarations
        resp = await this.feedService.findById(comment.objectId);
        comment.recipientId = resp.fromSourceId;
        link = `${process.env.USER_URL}/post/${comment.objectId}`;
        // Check if any team has disabled comments
        const teams = await this.teamService.find({
          $or: [
            { memberIds: { $in: [resp.fromSourceId] } },
            { owners: { $in: [resp.fromSourceId] } }
          ]
        });
        if (teams.some((t) => t.showComments === false)) {
          throw new ForbiddenException('Comments are turned off for this post.');
        }
        // Check if highschool comment is disabled (only for regular comments, not reactions)
        const allowHighschoolComment = SettingService.getValueByKey(SETTING_KEYS.ALLOW_HIGHSCHOOL_COMMENT);
        if (!data.commentReactionId && allowHighschoolComment === false && teams.some((t) => t.educationType === 'High School')) {
          throw new ForbiddenException('Comments are disabled for high school athletes.');
        }
        const isCoach = teams.some((t) => t.owners?.map((o) => o.toString()).includes(user?._id.toString()));
        const isFeedCreator = resp.fromSourceId.toString() === user?._id.toString();
        // Check commentModerationAccess setting
        // Default is 'coaches' - only coaches can moderate
        // If 'coaches_and_poster' - both coaches and poster can moderate
        const canPosterModerate = teams.every((t) => t.commentModerationAccess === 'coaches_and_poster');
        if (isCoach || (canPosterModerate && isFeedCreator)) {
          canModerate = true;
        }
        break;
      }
      case OBJECT_TYPE.VIDEO: {
        // eslint-disable-next-line no-case-declarations
        resp = await this.videoService.findById(comment.objectId);
        comment.recipientId = resp.performerId;
        link = `${process.env.USER_URL}/video/${comment.objectId}`;
        // Check if highschool comment is disabled for video (only for regular comments, not reactions)
        const allowHsCommentVideo = SettingService.getValueByKey(SETTING_KEYS.ALLOW_HIGHSCHOOL_COMMENT);
        if (!data.commentReactionId && allowHsCommentVideo === false) {
          const videoTeams = await this.teamService.find({
            $or: [
              { memberIds: { $in: [resp.performerId] } },
              { owners: { $in: [resp.performerId] } }
            ]
          });
          if (videoTeams.some((t) => t.educationType === 'High School')) {
            throw new ForbiddenException('Comments are disabled for high school athletes.');
          }
        }
        break;
      }
      case OBJECT_TYPE.COMMENT:
        // eslint-disable-next-line no-case-declarations
        resp = await this.findById(comment.objectId);
        comment.recipientId = resp.recipientId;
        break;
      default:
        break;
    }

    const newComment = await this.commentModel.create(comment);
    if (!newComment.commentReactionId) {
      const res = await this.moderationService.create({
        objectId: newComment._id,
        objectType: 'comment',
        sourceId: newComment.recipientId
      }, user, comment.content);
      moderation = res;
    } else {
      const commentReaction = await this.commentReactionService.findOne(comment?.commentReactionId);
      if (commentReaction) {
        newComment.content = commentReaction.content;
      }
    }

    await this.queueEventService.publish(COMMENT_CHANNEL, {
      channel: COMMENT_CHANNEL,
      eventName: EVENT.CREATED,
      data: new CommentDto(newComment)
    });
    const [performerInfo, userInfo, performer] = await Promise.all([
      this.performerService.findById(user._id),
      this.userService.findById(user._id),
      comment.recipientId && this.performerService.findById(comment.recipientId)
    ]);

    performer?.email
      && (await this.mailerService.send({
        subject: 'New comment',
        to: performer?.email,
        data: {
          contentType: comment.objectType,
          userName: user?.name || user?.username,
          link
        },
        template: 'performer-comment-content'
      }));

    const returnData = new CommentDto(newComment);
    // eslint-disable-next-line no-nested-ternary
    returnData.creator = (userInfo && new UserDto(userInfo).toResponse())
      || (performerInfo && new PerformerDto(performerInfo).toResponse());
    if (canModerate && moderation) {
      returnData.moderation = moderation;
      returnData.canModerate = canModerate;
    }

    return returnData;
  }

  public async findById(id) {
    const data = await this.commentModel.findById(id);
    return data;
  }

  public async update(
    id: string | Types.ObjectId,
    payload: CommentEditPayload,
    user: UserDto
  ): Promise<any> {
    const comment = await this.commentModel.findById(id);
    if (!comment) {
      throw new EntityNotFoundException();
    }
    const data = { ...payload };
    if (comment.createdBy.toString() !== user._id.toString()) {
      throw new ForbiddenException();
    }
    await this.commentModel.updateOne({ _id: id }, data);
    return { updated: true };
  }

  public async deleteMany(query) {
    await this.commentModel.deleteMany(query);
  }

  public async delete(id: string | Types.ObjectId, user?: UserDto) {
    const comment = await this.commentModel.findById(id);
    if (!comment) {
      throw new EntityNotFoundException();
    }
    if (!user.isPerformer && comment.createdBy.toString() !== user._id.toString()) {
      throw new ForbiddenException();
    }
    const moderation = await this.moderationService.findOne({ objectId: comment._id, objectType: 'comment' });
    if (moderation) {
      await this.moderationService.deleteOne(moderation._id);
    }
    await this.commentModel.deleteOne({ _id: id });
    await this.queueEventService.publish(COMMENT_CHANNEL, {
      channel: COMMENT_CHANNEL,
      eventName: EVENT.DELETED,
      data: new CommentDto(comment)
    });
    return comment;
  }

  public async findByIds(ids: any[]): Promise<CommentDto[]> {
    const users = await this.commentModel
      .find({ _id: { $in: ids } })
      .lean()
      .exec();
    return users.map((u) => new CommentDto(u));
  }

  public async search(
    req: CommentSearchRequestPayload,
    user: UserDto
  ): Promise<PageableData<CommentDto>> {
    const query = {} as any;
    const moderatedContents = await this.moderationService.getUnModerated();
    const hiddenCommentIds = moderatedContents.map((p) => p.objectId);
    let applyModeration = true;
    let canModerate = false;
    if (req.objectId) {
      query.objectId = req.objectId;
      if (req.objectType === OBJECT_TYPE.FEED) {
        const feed = await this.feedService.findById(req.objectId);
        if (feed) {
          const teams = await this.teamService.find({
            $or: [
              { memberIds: { $in: [feed.fromSourceId] } },
              { owners: { $in: [feed.fromSourceId] } }
            ]
          });
          const isCoach = teams.some((t) => t.owners?.map((o) => o.toString()).includes(user?._id.toString()));
          const isFeedCreator = feed.fromSourceId.toString() === user?._id.toString();
          // Check commentModerationAccess setting
          // Default is 'coaches' - only coaches can moderate
          // If 'coaches_and_poster' - both coaches and poster can moderate
          const canPosterModerate = teams.every((t) => t.commentModerationAccess === 'coaches_and_poster');

          if (isCoach || (canPosterModerate && isFeedCreator)) {
            applyModeration = false;
            canModerate = true;
          }
        }
      }
    }

    if (applyModeration) {
      query.$or = [
        { _id: { $nin: hiddenCommentIds } },
        { createdBy: user?._id }
      ];
    }
    const sort = {
      createdAt: -1
    } as any;
    const [data, total] = await Promise.all([
      this.commentModel.find(query).sort(sort).limit(req.limit).skip(req.offset),
      this.commentModel.countDocuments(query)
    ]);
    const comments = data.map((d) => new CommentDto(d));
    const commentIds = data.map((d) => d._id);
    const UIds = data.map((d) => d.createdBy);
    const [users, performers, reactions, moderations] = await Promise.all([
      UIds.length ? this.userService.findByIds(UIds) : [],
      UIds.length ? this.performerService.findByIds(UIds) : [],
      user && commentIds.length
        ? this.reactionService.findByQuery({ objectId: { $in: commentIds }, createdBy: user._id })
        : [],
      this.moderationService.find({ objectId: { $in: commentIds } })
    ]);

    const moderatorIds = moderations.map((m) => m.moderatorId).filter((id) => id);
    const moderators = moderatorIds.length ? await this.performerService.findByIds(moderatorIds) : [];
    await comments.reduce(async (cb, comment: CommentDto) => {
      await cb;
      const performer = performers.find((p) => p._id.toString() === comment.createdBy.toString());
      const userComment = users.find((u) => u._id.toString() === comment.createdBy.toString());
      const liked = reactions.find(
        (reaction) => reaction.objectId.toString() === comment._id.toString()
      );
      const moderation = moderations.find((m) => m.objectId.toString() === comment._id.toString());
      if (moderation) {
        comment.moderation = moderation.toObject ? moderation.toObject() : moderation;
        if (moderation.moderatorId) {
          const moderator = moderators.find((m) => m._id.toString() === moderation.moderatorId.toString());
          if (moderator) {
            comment.moderation.moderator = new UserDto(moderator).toResponse();
          }
        }
      }
      // eslint-disable-next-line no-nested-ternary
      comment.creator = performer
        ? new PerformerDto(performer).toSearchResponse()
        : userComment
          ? new UserDto(userComment).toResponse()
          : null;
      comment.isLiked = !!liked;
      comment.isAuth = `${user?._id}` === `${comment.recipientId}` || `${user?._id}` === `${comment.createdBy}`;
      if (comment.objectType === OBJECT_TYPE.FEED) {
        const feed = await this.feedService.findById(comment.objectId);
        const teams = await this.teamService.findByAthleteId(feed?.fromSourceId);
        const ownerStringIds = flattenDeep(teams.map((t) => t.owners.toString()));
        if (ownerStringIds.includes(user?._id.toString()) || comment.isAuth) {
          comment.canDelete = true;
        }
      } else if (comment.objectType === OBJECT_TYPE.COMMENT) {
        const parentComment = await this.findById(comment.objectId);
        const feed = await this.feedService.findById(parentComment.objectId);
        const teams = await this.teamService.findByAthleteId(feed?.fromSourceId);
        const ownerStringIds = flattenDeep(teams.map((t) => t.owners.toString()));
        if (ownerStringIds.includes(user?._id.toString()) || comment.isAuth) {
          comment.canDelete = true;
        }
      }
      comment.canModerate = canModerate;
      const commentReaction = await this.commentReactionService.findOne(comment?.commentReactionId);
      if (commentReaction) {
        comment.content = commentReaction.content;
      }
      return Promise.resolve();
    }, Promise.resolve());
    return {
      data: comments,
      total
    };
  }
}
