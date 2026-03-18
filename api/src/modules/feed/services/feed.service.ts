import {
  Injectable, Inject, forwardRef, HttpException
} from '@nestjs/common';
import { Model, Types } from 'mongoose';
import {
  EntityNotFoundException,
  QueueEventService, ForbiddenException
} from 'src/kernel';
import { flattenDeep, uniq, uniqBy } from 'lodash';
import { PerformerService } from 'src/modules/performer/services';
import { FileService } from 'src/modules/file/services';
import { SubscriptionService } from 'src/modules/subscription/services/subscription.service';
import { EVENT, STATUS } from 'src/kernel/constants';
import { REACTION, REACTION_TYPE } from 'src/modules/reaction/constants';
import { PurchaseItemType, PURCHASE_ITEM_STATUS, PURCHASE_ITEM_TARTGET_TYPE } from 'src/modules/token-transaction/constants';
import { REF_TYPE } from 'src/modules/file/constants';
import { PaymentSearchService, PaymentService, StripeService } from 'src/modules/payment/services';
import { UserDto } from 'src/modules/user/dtos';
import { isObjectId, toObjectId } from 'src/kernel/helpers/string.helper';
import * as moment from 'moment';
import { FollowService } from 'src/modules/follow/services/follow.service';
import { BlockService } from 'src/modules/block/services';
import { TeamService } from 'src/modules/team/services';
import { ModerationDto } from 'src/modules/moderation/dtos/moderation.dto';
import { ModerationService } from 'src/modules/moderation/services';
import { TeamDto } from 'src/modules/team/dtos';
import { BoosterGroupService } from 'src/modules/booster-group/services';
import { ReactionService } from 'src/modules/reaction/services';
import { UserService } from 'src/modules/user/services';
import { MODERATION_FEED_CHANNEL } from 'src/modules/moderation/constants';
import { InjectModel } from '@nestjs/mongoose';
import { Moderation } from 'src/modules/moderation/schemas/moderation.schema';
import { FeedDto, PollDto } from '../dtos';
import { InvalidFeedTypeException, AlreadyVotedException, PollExpiredException } from '../exceptions';
import {
  FEED_TYPES, POLL_TARGET_SOURCE,
  PERFORMER_FEED_CHANNEL, VOTE_FEED_CHANNEL, FEED_TYPE
} from '../constants';
import { FeedCreatePayload, FeedSearchRequest, PollCreatePayload } from '../payloads';
import {
  FeedModel, PollModel, VoteModel, ScheduledStreamNotificationModel, FeedSourceModel
} from '../models';
import {
  FEED_PROVIDER, POLL_PROVIDER, VOTE_PROVIDER, SCHEDULED_STREAM_NOTIFICATION_PROVIDER,
  FEED_SOURCE_PROVIDER
} from '../providers';

@Injectable()
export class FeedService {
  constructor(
    @InjectModel(Moderation.name) private moderationModel: Model<Moderation>,
    @Inject(forwardRef(() => FollowService))
    private readonly followService: FollowService,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(forwardRef(() => PaymentSearchService))
    private readonly paymentSearchService: PaymentSearchService,
    @Inject(forwardRef(() => PaymentService))
    private readonly paymentService: PaymentService,
    @Inject(forwardRef(() => ReactionService))
    private readonly reactionService: ReactionService,
    @Inject(forwardRef(() => SubscriptionService))
    private readonly subscriptionService: SubscriptionService,
    @Inject(forwardRef(() => FileService))
    private readonly fileService: FileService,
    @Inject(forwardRef(() => StripeService))
    private readonly stripeService: StripeService,
    @Inject(forwardRef(() => TeamService))
    private readonly teamService: TeamService,
    @Inject(POLL_PROVIDER)
    private readonly PollVoteModel: Model<PollModel>,
    @Inject(VOTE_PROVIDER)
    private readonly voteModel: Model<VoteModel>,
    @Inject(SCHEDULED_STREAM_NOTIFICATION_PROVIDER)
    private readonly scheduledStreamNotificationModel: Model<ScheduledStreamNotificationModel>,
    @Inject(FEED_PROVIDER)
    private readonly feedModel: Model<FeedModel>,
    @Inject(FEED_SOURCE_PROVIDER)
    private readonly feedSourceModel: Model<FeedSourceModel>,
    private readonly queueEventService: QueueEventService,
    private readonly blockService: BlockService,
    @Inject(forwardRef(() => ModerationService))
    private readonly moderationService: ModerationService,
    private readonly boosterGroupService: BoosterGroupService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService
  ) {
  }

  public async find(query) {
    return this.feedModel.find(query);
  }

  public async findById(id) {
    const data = await this.feedModel.findById(id);
    return data;
  }

  public async findByIds(ids: string[] | Types.ObjectId[]) {
    const data = await this.feedModel.find({ _id: { $in: ids } });
    return data;
  }

  public async findOneByQuery(query) {
    return this.feedModel.findOne(query);
  }

  public async updateFeedById(id: string | Types.ObjectId, data: any) {
    return this.feedModel.findByIdAndUpdate(id, data);
  }

  public async togglePinFeedSource(feedId: string | Types.ObjectId, sourceId: string | Types.ObjectId, sourceType: string) {
    const feedSource = await this.feedSourceModel.findOne({
      feedId: toObjectId(feedId),
      sourceId: toObjectId(sourceId),
      sourceType
    });
    if (!feedSource) throw new EntityNotFoundException('FeedSource not found');
    const isPinned = !feedSource.isPinned;
    feedSource.isPinned = isPinned;
    feedSource.pinnedAt = isPinned ? new Date() : null;
    await feedSource.save();
    return { isPinned };
  }

  public async handleCommentStat(feedId: string | Types.ObjectId, num = 1) {
    await this.feedModel.updateOne({ _id: feedId }, { $inc: { totalComment: num } });
  }

  private async _validatePayload(payload: FeedCreatePayload) {
    if (!FEED_TYPES.includes(payload.type)) {
      throw new InvalidFeedTypeException();
    }
  }

  public async populateFeedData(feeds: any, user: UserDto, jwToken?: string, options: any = {}) {
    const performerIds = uniq(
      feeds.map((f) => f.fromSourceId.toString())
    );
    const feedIds = feeds.map((f) => f._id);
    const pollIds = flattenDeep([feeds.map((f) => [f.pollIds])]);
    const fileIds = flattenDeep([feeds.map((f) => [f.fileIds])]);

    feeds.forEach((f) => {
      if (f.thumbnailId) fileIds.push(f.thumbnailId);
      if (f.teaserId) fileIds.push(f.teaserId);
    });
    const [performers, files, actions, subscriptions, transactions, polls, follows, moderations, feedSources] = await Promise.all([
      performerIds.length ? this.performerService.findByIds(performerIds) : [],
      fileIds.length ? this.fileService.findByIds(fileIds) : [],
      user && user._id ? this.reactionService.findByQuery({
        objectType: REACTION_TYPE.FEED,
        objectId: { $in: feedIds },
        createdBy: user._id
      }) : [],
      user && user._id ? this.subscriptionService.findSubscriptionList({
        userId: user._id,
        performerId: { $in: performerIds }
      }) : [],
      user && user._id ? this.paymentSearchService.findByQuery({
        sourceId: user._id,
        targetId: { $in: feedIds },
        target: PURCHASE_ITEM_TARTGET_TYPE.FEED,
        status: PURCHASE_ITEM_STATUS.SUCCESS
      }) : [],
      pollIds.length ? this.PollVoteModel.find({ _id: { $in: pollIds } }) : [],
      user && user._id ? this.followService.find({
        followerId: user._id,
        followingId: { $in: performerIds }
      }) : [],
      this.moderationService.find({ objectId: feedIds }),
      this.feedSourceModel.find({ feedId: { $in: feedIds } }).lean()
    ]);

    // teamIds of all source performers of feed
    const allPerformersTeams = performerIds.length ? await this.teamService.find({
      $or: [
        { memberIds: { $in: performerIds } },
        { owners: { $in: performerIds } }
      ]
    }) : [];

    const teamLogoIds = allPerformersTeams.map((t) => t.logoId).filter(Boolean);
    const teamStripeAccountIds = allPerformersTeams.map((s) => s.stripeAccountId).filter(Boolean);

    const [allTeamLogos, allTeamStripeAccounts] = await Promise.all([
      teamLogoIds.length ? this.fileService.findByIds(teamLogoIds) : [],
      teamStripeAccountIds.length ? this.stripeService.getAccountsPublicInfo(teamStripeAccountIds) : []
    ]);

    const teamIdsFromPerformers = flattenDeep([performers.map((p) => [...p.teamIds, ...p.teamManageIds])]).filter((teamId) => teamId);
    const teamSubscriptions = (user && user._id) ? await this.subscriptionService.findSubscriptionList({
      userId: user._id,
      teamId: { $in: teamIdsFromPerformers }
    }) : [];
    const moderatorIds = moderations.map((m) => m.moderatorId);
    const [performerModerates, adminModerates] = await Promise.all([
      this.performerService.findByIds(moderatorIds),
      this.userService.findByIds(moderatorIds)
    ]);

    const data = await feeds.reduce(async (cb, f) => {
      const results = await cb;
      const feed = new FeedDto(f);
      const { sourceId } = options;
      const currentFeedSources = feedSources.filter((fs) => fs.feedId.toString() === f._id.toString());
      feed.teamIds = currentFeedSources.filter((fs) => fs.sourceType === 'team').map((fs) => fs.sourceId);

      const like = actions.find((l) => l.objectId.toString() === f._id.toString() && l.action === REACTION.LIKE);
      feed.isLiked = !!like;
      const bookmarked = actions.find((l) => l.objectId.toString() === f._id.toString() && l.action === REACTION.BOOKMARK);
      feed.isBookMarked = !!bookmarked;

      feed.isPinned = currentFeedSources.some((fs) => fs.isPinned && (!sourceId || fs.sourceId.toString() === sourceId.toString()));
      const pinnedSource = currentFeedSources.find((fs) => fs.isPinned && (!sourceId || fs.sourceId.toString() === sourceId.toString()));
      feed.pinnedAt = pinnedSource ? pinnedSource.pinnedAt : null;

      const subscription = subscriptions.find((s) => `${s.performerId}` === `${f.fromSourceId}`);
      feed.isSubscribed = subscription && moment().isBefore(subscription.expiredAt);
      feed.isBought = !!transactions.find((transaction) => `${transaction.targetId}` === `${f._id}`);
      feed.isFollowed = !!follows.find((fol) => `${fol.followingId}` === `${f.fromSourceId}`);
      if (feed.isSale && !feed.price) {
        feed.isBought = true;
      }
      const performer = performers.find((p) => p._id.toString() === f.fromSourceId.toString());
      if (performer) {
        let isTeamMatch = false;
        if (feed.teamIds && feed.teamIds.length) {
          const feedTeamIds = feed.teamIds.map((id) => id.toString());
          isTeamMatch = feedTeamIds.some((teamId) => (user?.teamManageIds || []).includes(teamId) || (user?.teamIds || []).includes(teamId));
        }
        feed.isTeamMemberOwner = isTeamMatch;
        feed.performer = performer.toPublicDetailsResponse();
        // check fromSourceId exists in memberIds of teamSubscriptions
        // If 1 user subscribed a team which this performer is a member, they can view contents of performer in anywhere
        // even in the team page they not sub.
        const teamSubscription = teamSubscriptions.find((s) => teamIdsFromPerformers.map((p) => p.toString()).includes(s?.teamId.toString()));
        feed.isTeamSubscribed = teamSubscription && moment().isBefore(teamSubscription.expiredAt);
        if (subscription && subscription.usedFreeSubscription) {
          feed.performer.isFreeSubscription = false;
        }
        // teams of performer
        const teams = allPerformersTeams.filter((t) => (t.memberIds || []).map((id) => id.toString()).includes(f.fromSourceId.toString()) || (t.owners || []).map((id) => id.toString()).includes(f.fromSourceId.toString()));

        const teamArray = teams.map((t) => {
          const teamDto = new TeamDto(t);
          const subscriptionTeam = teamSubscriptions.find((s) => `${s.teamId}` === `${teamDto._id}`);
          teamDto.isTeamSubscribed = subscriptionTeam && moment().isBefore(subscriptionTeam.expiredAt);
          const logo = allTeamLogos.find((l) => l._id.toString() === t.logoId?.toString());
          if (logo) {
            teamDto.logo = {
              url: logo.getUrl(),
              mimeType: logo.mimeType
            };
          }
          const teamStripeAccount = allTeamStripeAccounts.find((s) => s && `${s.teamId}` === `${teamDto._id}`);
          if (teamStripeAccount) {
            teamDto.stripeInfo = teamStripeAccount;
          }
          return teamDto;
        });
        feed.performer.teams = teamArray;
      }
      const feedFileStringIds = (f.fileIds || []).map((fileId) => fileId.toString());
      const feedPollStringIds = (f.pollIds || []).map((pollId) => pollId.toString());
      feed.polls = polls.filter((p) => feedPollStringIds.includes(p._id.toString()));
      const feedFiles = files.filter((file) => feedFileStringIds.includes(file._id.toString()));
      if ((user && user._id && `${user._id}` === `${f.fromSourceId}`)
        || (user && user.roles && user.roles.some((r: string) => r === 'admin' || r === 'sub-admin'))) {
        feed.isSubscribed = true;
        feed.isBought = true;
      }
      feed.setFiles(feedFiles, {
        token: jwToken
      });

      if (feed.thumbnailId) {
        const thumbnail = files.find((file) => file._id.toString() === feed.thumbnailId.toString());
        feed.thumbnail = thumbnail && {
          ...thumbnail.toResponse(),
          thumbnails: thumbnail.getThumbnails(),
          url: thumbnail.getUrl()
        };
      }
      if (feed.teaserId) {
        const teaser = files.find((file) => file._id.toString() === feed.teaserId.toString());
        feed.teaser = teaser && {
          ...teaser,
          thumbnails: teaser.getThumbnails(),
          url: teaser.getUrl()
        };
      }

      const moderation = moderations.find((m) => m?.objectId?.toString() === feed._id.toString());
      if (moderation) {
        // Get admin when admin moderation
        const performerModerate = performerModerates.find((m) => m?._id?.toString() === moderation?.moderatorId?.toString());
        const adminModerate = adminModerates.find((m) => m?._id?.toString() === moderation?.moderatorId?.toString());
        feed.moderation = {
          ...new ModerationDto(moderation),
          moderator: performerModerate || adminModerate
        };
      }
      results.push(feed);
      return results;
    }, [] as any);
    return data;
  }

  public async findOne(id: string, user: UserDto, jwToken: string): Promise<FeedDto> {
    const hideAccounts = await this.performerService.findHiddenAccounts();
    const hideAccountIds = hideAccounts?.length > 0 ? hideAccounts.map((acc) => acc._id).filter((pid) => pid.toString() !== user?._id.toString()) : [];
    const query = isObjectId(id) ? { _id: id, fromSourceId: { $nin: hideAccountIds } } : { slug: id, fromSourceId: { $nin: hideAccountIds } };
    const feed = await this.feedModel.findOne(query);

    if (!feed) {
      throw new EntityNotFoundException();
    }

    const moderatedContent = await this.moderationService.findOne({ objectId: feed._id });
    const isModerated = (['rejected', 'pending'].includes(moderatedContent?.status as string)
      && user._id.toString() !== feed.fromSourceId.toString() && !user.roles.some((r: string) => r === 'admin' || r === 'sub-admin'));

    if (isModerated) {
      throw new EntityNotFoundException();
    }

    const newFeed = await this.populateFeedData([feed], user, jwToken);
    return newFeed[0];
  }

  public async create(payload: FeedCreatePayload, user: UserDto): Promise<any> {
    await this._validatePayload(payload);
    const fromSourceId = user.roles && user.roles.some((r: string) => r === 'admin' || r === 'sub-admin') && payload.fromSourceId ? payload.fromSourceId : user._id;
    const performer = await this.performerService.findById(fromSourceId);
    if (!performer) throw new EntityNotFoundException();
    const checkIsCoach = await this.teamService.checkIsCoach(fromSourceId);
    const checkInvitedByCoach = await this.teamService.checkInvitedByCoach(fromSourceId);
    const teams = await this.teamService.find({ $or: [{ memberIds: performer._id }, { owners: performer._id }] });

    if ((performer.educationType !== 'High School' && !performer.verifiedDocument) && !checkIsCoach && !checkInvitedByCoach && (!teams.length && !performer.verifiedDocument)) {
      throw new HttpException('This creator hasn\'t verified document with Stripe yet!', 404);
    }

    // Check if performer is blocked from scheduled streaming by any team
    if (payload.type === FEED_TYPE.SCHEDULED_STREAMING) {
      const blockedByTeam = teams.find((team) => team.allowAthleteGoLive === false);
      if (blockedByTeam) {
        throw new ForbiddenException(`You are not allowed to create scheduled streams. Your team "${blockedByTeam.name}" has disabled live streaming for athletes.`);
      }
    }

    const data = { ...payload } as any;
    data.slug = `post-${new Date().getTime()}`;
    const slugCheck = await this.feedModel.countDocuments({
      slug: data.slug
    });
    if (slugCheck) {
      data.slug = `${data.slug}${new Date().getTime()}`;
    }

    // Determine teamIds for the feed
    let feedTeamIds = [];
    if (payload.isAllTeam) {
      feedTeamIds = teams.map((t) => t._id);
    } else if (payload.teamIds && payload.teamIds.length) {
      const validTeamIds = teams.map((t) => t._id.toString());
      const invalidIds = payload.teamIds.filter((id) => !validTeamIds.includes(id));
      if (invalidIds.length) {
        throw new HttpException('You do not belong to one or more selected teams', 400);
      }
      feedTeamIds = payload.teamIds.map((id) => toObjectId(id));
    }

    delete data.teamIds;

    const feed = await this.feedModel.create({
      ...data,
      fromSource: 'performer',
      fromSourceId
    } as any);

    const feedSources = [];
    feedSources.push({
      feedId: feed._id,
      sourceId: fromSourceId,
      sourceType: 'performer'
    });

    feedTeamIds.forEach((teamId) => {
      feedSources.push({
        feedId: feed._id,
        sourceId: teamId,
        sourceType: 'team'
      });
    });

    if (feedSources.length > 0) {
      await this.feedSourceModel.insertMany(feedSources);
    }

    if (feed.fileIds && feed.fileIds.length) {
      await feed.fileIds.map((fileId) => this.fileService.addRef((fileId as any), {
        itemId: feed._id,
        itemType: REF_TYPE.FEED
      }));
    }

    await this.queueEventService.publish(
      MODERATION_FEED_CHANNEL,
      {
        channel: MODERATION_FEED_CHANNEL,
        eventName: EVENT.UPDATED,
        data: {
          feed,
          performer,
          payload,
          user
        }
      }
    );
    feed.teaserId && await this.fileService.addRef((feed.teaserId as any), {
      itemId: feed._id,
      itemType: REF_TYPE.FEED
    });
    feed.thumbnailId && await this.fileService.addRef((feed.thumbnailId as any), {
      itemId: feed._id,
      itemType: REF_TYPE.FEED
    });
    if (feed.status === STATUS.ACTIVE) {
      await this.queueEventService.publish(
        PERFORMER_FEED_CHANNEL,
        {
          channel: PERFORMER_FEED_CHANNEL,
          eventName: EVENT.CREATED,
          data: new FeedDto(feed)
        }
      );
    }
    // to get notification
    if (feed.type === FEED_TYPE.SCHEDULED_STREAMING) {
      await this.scheduledStreamNotificationModel.create({
        feedId: feed._id,
        performerId: feed.fromSourceId,
        scheduledAt: feed.streamingScheduled,
        notified: false,
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }
    const dto = new FeedDto(feed);
    dto.teamIds = feedTeamIds;
    const feedLength = await this.feedModel.countDocuments({
      fromSourceId: performer._id
    });
    if (feedLength === 1) {
      dto.isFirst = true;
    }
    return dto;
  }

  public async updateFeed(id: string, user: UserDto, payload: FeedCreatePayload): Promise<any> {
    const feed = await this.feedModel.findById(id);
    if (!feed || ((!user.roles || !user.roles.some((r: string) => r === 'admin' || r === 'sub-admin')) && feed.fromSourceId.toString() !== user._id.toString())) throw new EntityNotFoundException();
    const data = { ...payload } as any;
    data.updatedAt = new Date();
    if (!feed.slug) {
      data.slug = `post-${new Date().getTime()}`;
      const slugCheck = await this.feedModel.countDocuments({
        slug: data.slug,
        _id: { $ne: feed._id }
      });
      if (slugCheck) {
        data.slug = `${data.slug}${new Date().getTime()}`;
      }
    }
    const oldStatus = feed.status;

    // Validate and convert teamIds if provided
    let feedTeamIds = [];
    const performer = await this.performerService.findById(feed.fromSourceId);
    const teams = await this.teamService.find({ $or: [{ memberIds: performer._id }, { owners: performer._id }] });
    if (payload.isAllTeam) {
      feedTeamIds = teams.map((t) => t._id);
    } else if (payload.teamIds && payload.teamIds.length) {
      const validTeamIds = teams.map((t) => t._id.toString());
      const invalidIds = payload.teamIds.filter((tid) => !validTeamIds.includes(tid));
      if (invalidIds.length) {
        throw new HttpException('You do not belong to one or more selected teams', 400);
      }
      feedTeamIds = payload.teamIds.map((tid) => toObjectId(tid));
    }

    delete data.teamIds;

    await this.feedModel.updateOne({ _id: id }, data);
    const newFeed = await this.feedModel.findById(id);
    const dto = new FeedDto(newFeed);
    dto.teamIds = feedTeamIds;

    // Sync FeedSource
    await this.feedSourceModel.deleteMany({ feedId: id });
    const feedSources = [];
    feedSources.push({
      feedId: feed._id,
      sourceId: feed.fromSourceId,
      sourceType: 'performer'
    });

    feedTeamIds.forEach((teamId) => {
      feedSources.push({
        feedId: feed._id,
        sourceId: teamId,
        sourceType: 'team'
      });
    });

    if (feedSources.length > 0) {
      await this.feedSourceModel.insertMany(feedSources);
    }
    const currentFileIds = [...feed.fileIds, feed.teaserId, feed.thumbnailId].filter(Boolean).map((f) => f.toString());
    const payloadFileIds = [...payload.fileIds, payload.teaserId, payload.thumbnailId].filter(Boolean);
    // Find new files to add references to
    const newFileIds = payloadFileIds.filter((_id) => !currentFileIds.includes(_id));
    if (newFileIds.length) {
      await newFileIds.map((fileId) => this.fileService.addRef((fileId as any), {
        itemId: feed._id,
        itemType: REF_TYPE.FEED
      }));
    }

    // If a file is added or the text changes, set the status to 'pending'
    if (newFileIds.length || (payload.text !== feed.text)) {
      // Temporarily disabled, awaiting new file moderation
      await this.moderationService.updateOne(
        { objectId: feed._id },
        {
          $set: {
            status: 'pending',
            updatedAt: Date.now()
          }
        }
      );
    }

    // Find files that are no longer in use and remove them, including teaser and thumbnail
    const payloadFileIdsSet = new Set(payloadFileIds);
    const removedFileIds = currentFileIds.filter((_id) => !payloadFileIdsSet.has(_id));
    if (removedFileIds.length) {
      await Promise.all([
        removedFileIds.map((_id) => this.fileService.remove(_id)),
        removedFileIds.map((_id) => this.moderationService.updateOne(
          { objectId: feed._id },
          {
            $set: { updatedAt: Date.now() },
            $pull: { 'metadata.files': { fileId: toObjectId(_id) } }
          },
          false
        ))
      ]);
    }

    await this.queueEventService.publish(
      MODERATION_FEED_CHANNEL,
      {
        channel: MODERATION_FEED_CHANNEL,
        eventName: EVENT.UPDATED,
        data: {
          feed,
          performer,
          payload,
          user
        }
      }
    );
    if (newFeed.type === FEED_TYPE.SCHEDULED_STREAMING) {
      await this.scheduledStreamNotificationModel.updateOne({
        feedId: newFeed._id
      }, {
        performerId: newFeed.fromSourceId,
        notified: false,
        scheduledAt: feed.streamingScheduled,
        updatedAt: new Date()
      }, {
        upsert: true
      });
    }

    await this.queueEventService.publish(
      PERFORMER_FEED_CHANNEL,
      {
        channel: PERFORMER_FEED_CHANNEL,
        eventName: EVENT.UPDATED,
        data: {
          ...new FeedDto(newFeed),
          status: newFeed.status,
          oldStatus
        }
      }
    );
    return dto;
  }

  public async deleteFeed(id: string, user: UserDto) {
    if (!isObjectId(id)) throw new EntityNotFoundException();
    const feed = await this.feedModel.findById(id);
    if (!feed) {
      throw new EntityNotFoundException();
    }
    if (user.roles && !user.roles.some((r: string) => r === 'admin' || r === 'sub-admin') && `${user._id}` !== `${feed.fromSourceId}`) {
      throw new HttpException('You don\'t have permission to remove this post', 403);
    }
    await Promise.all([
      this.feedModel.deleteOne({ _id: feed._id }),
      this.feedSourceModel.deleteMany({ feedId: feed._id }),
      feed.thumbnailId && this.fileService.remove(feed.thumbnailId),
      feed.teaserId && this.fileService.remove(feed.teaserId),
      this.moderationService.deleteOne({ objectId: feed._id }),
      ...feed.fileIds.map((_id) => this.fileService.remove(_id))
    ]);
    await this.queueEventService.publish(
      PERFORMER_FEED_CHANNEL,
      {
        channel: PERFORMER_FEED_CHANNEL,
        eventName: EVENT.DELETED,
        data: { ...new FeedDto(feed), user }
      }
    );
    return { success: true };
  }

  public async search(req: FeedSearchRequest, user: UserDto, jwToken: string, defaultQuery = {} as any) {
    const query = {
      ...defaultQuery
    } as any;

    if (!defaultQuery?.fromSourceId) {
      if (!user.roles || !user.roles.some((r: string) => r === 'admin' || r === 'sub-admin')) {
        query.fromSourceId = user._id;
      }
    }

    if (user.roles && user.roles.some((r: string) => r === 'admin' || r === 'sub-admin') && req.performerId) {
      query.fromSourceId = toObjectId(req.performerId);
    }

    if (req.fromDate && req.toDate) {
      query.createdAt = {
        $gte: moment(req.fromDate).startOf('day').toDate(),
        $lte: moment(req.toDate).endOf('day').toDate()
      };
    }

    if (req.type) {
      query.type = req.type;
    }

    if (req.q) {
      const regexp = new RegExp(
        req.q.toLowerCase().replace(/[^a-zA-Z0-9\s]/g, ''),
        'i'
      );
      query.text = { $regex: regexp };
    }

    let sort = {
      updatedAt: -1
    } as any;

    if (req.sort && req.sortBy) {
      sort = {
        [req.sortBy]: req.sort
      };
    }

    if (req.teamId) {
      const teamFeedSources = await this.feedSourceModel.find({
        sourceId: toObjectId(req.teamId),
        sourceType: 'team'
      }).lean();
      const teamFeedIds = teamFeedSources.map((fs) => fs.feedId);
      query._id = { ...(query._id || {}), $in: teamFeedIds };
    }

    if (req?.objectIds?.length) {
      query._id = { $in: req.objectIds };
    }

    if (req.moderationStatus) {
      const moderationFeeds = await this.moderationModel.find({
        status: req.moderationStatus,
        objectType: 'feed'
      }).lean()
        .sort(sort)
        .limit(200);
      const moderationFeedIds = moderationFeeds.map((m) => m.objectId);
      query._id = { $in: moderationFeedIds };
    }

    const [data, total] = await Promise.all([
      this.feedModel
        .find(query)
        .lean()
        .sort(sort)
        .limit(req.limit)
        .skip(req.offset),
      this.feedModel.countDocuments(query)
    ]);

    // populate video, photo, etc...
    return {
      data: await this.populateFeedData(data, user, jwToken, {
        sourceId: req.teamId || req.performerId || null
      }),
      total
    };
  }

  public async userSearchFeeds(req: FeedSearchRequest, user: UserDto, jwToken: string) {
    const query = {
      status: STATUS.ACTIVE
    } as any;

    // content not moderated
    const moderatedContents = await this.moderationService.getUnModerated();
    const hiddenFeedIds = moderatedContents.map((p) => p.objectId);
    if (req?.performerId !== user?._id?.toString()) {
      query._id = { $nin: hiddenFeedIds };
    }

    // check hidden account
    const hideAccounts = await this.performerService.findHiddenAccounts();
    const hideAccountIds = hideAccounts?.length > 0 ? hideAccounts.map((acc) => acc._id).filter((id) => id.toString() !== user?._id.toString()) : [];
    // check performer block user
    if (user && !user.isPerformer && !req.performerId) {
      const blocks = await this.blockService.userSearch(user._id);
      const performerIds = blocks?.length > 0 ? blocks.map((b) => b.sourceId) : [];
      query.fromSourceId = { $nin: performerIds.concat(hideAccountIds) };
    }

    let pinnedFeeds = [];
    if (req.isHome === 'true') {
      const [subscriptions, follows, boosterGroups, teams] = await Promise.all([
        user ? this.subscriptionService.findSubscriptionList({
          userId: user._id,
          expiredAt: { $gt: new Date() }
        }) : [],
        user ? this.followService.find({ followerId: user._id }) : [],
        user ? this.boosterGroupService.find({ boosterIds: user._id }) : [],
        user ? this.teamService.find({ $or: [{ memberIds: user._id }, { owners: user._id }] }) : []
      ]);
      const subPerIds = subscriptions.filter((s) => s.performerId).map((s) => `${s.performerId}`);
      const subTeamIds = subscriptions.filter((s) => s.teamId).map((s) => s.teamId);
      const folPerIds = follows.map((s) => `${s.followingId}`);
      const boosterGroupPerIds = boosterGroups.map((s) => `${s.sourceId}`);
      const userTeamIds = uniq([...teams.map((t) => t._id), ...subTeamIds]);

      const homePerformerIds = uniq([...subPerIds, ...folPerIds, ...boosterGroupPerIds, ...(user ? [user._id.toString()] : [])]);
      const orCriteria = [];

      if (userTeamIds.length) {
        const teamFeedSources = await this.feedSourceModel.find({
          sourceId: { $in: userTeamIds },
          sourceType: 'team'
        }).lean();
        const teamFeedIds = teamFeedSources.map((fs) => fs.feedId);
        if (teamFeedIds.length) {
          orCriteria.push({ _id: { $in: teamFeedIds } });
        }
      }

      if (homePerformerIds.length) {
        orCriteria.push({ fromSourceId: { $in: homePerformerIds } });
      }

      if (orCriteria.length) {
        query.$or = orCriteria;
      }

      const excludeIds = uniq([...hideAccountIds, ...(query.fromSourceId?.$nin || [])]);
      query.fromSourceId = { $nin: excludeIds };

      if (user && user.isPerformer && !teams.length) {
        delete query.$or;
        query.fromSourceId = { $nin: excludeIds };
      }

      // Get pinned feeds from the user's teams
      const pinnedFeedSources = await this.feedSourceModel.find({
        sourceId: { $in: userTeamIds },
        isPinned: true
      }).sort({ pinnedAt: -1 }).lean();

      if (pinnedFeedSources.length) {
        const pinnedFeedIds = pinnedFeedSources.map((fs) => fs.feedId.toString());
        const feeds = await this.feedModel
          .find({
            _id: { $in: pinnedFeedIds },
            fromSourceId: { $nin: hideAccountIds }
          })
          .lean();
        pinnedFeeds = pinnedFeedIds.map((id) => feeds.find((f) => f._id.toString() === id)).filter((f) => !!f);
      }
    }

    if (req.teamId) {
      const feedSources = await this.feedSourceModel.find({
        sourceId: toObjectId(req.teamId),
        sourceType: 'team'
      }).lean();
      const teamFeedIds = feedSources.map((fs) => fs.feedId);
      query._id = { $in: teamFeedIds };
      query.fromSourceId = { $nin: hideAccountIds };

      const pinnedTeamSources = await this.feedSourceModel.find({
        sourceId: toObjectId(req.teamId),
        sourceType: 'team',
        isPinned: true
      }).sort({ pinnedAt: -1 }).lean();

      if (pinnedTeamSources.length) {
        const pinnedFeedIds = pinnedTeamSources.map((fs) => fs.feedId.toString());
        const feeds = await this.feedModel
          .find({ _id: { $in: pinnedFeedIds } })
          .lean();
        pinnedFeeds = pinnedFeedIds.map((id) => feeds.find((f) => f._id.toString() === id)).filter((f) => !!f);
      }
    } else if (req.performerIds) {
      query.fromSourceId = { $in: req?.performerIds, $nin: hideAccountIds };
    }

    if (req.performerId) {
      query.fromSourceId = toObjectId(req.performerId);
    }

    if (req.type) {
      query.type = req.type;
    }

    if (req.q) {
      const regexp = new RegExp(
        req.q.toLowerCase().replace(/[^a-zA-Z0-9\s]/g, ''),
        'i'
      );
      query.text = { $regex: regexp };
    }
    if (req.fromDate && req.toDate) {
      query.createdAt = {
        $gte: moment(req.fromDate).startOf('day').toDate(),
        $lte: moment(req.toDate).endOf('day').toDate()
      };
    }
    const sort = {
      createdAt: -1
    } as any;

    const [data, total] = await Promise.all([
      this.feedModel
        .find(query)
        .lean()
        .sort(sort)
        .limit(req.limit)
        .skip(req.offset),
      this.feedModel.countDocuments(query)
    ]);
    const isFirstPage = !req.offset || Number(req.offset) === 0;
    const combinedData = isFirstPage && pinnedFeeds.length
      ? uniqBy([...pinnedFeeds, ...data], (f) => `${f._id}`)
      : data;
    // populate video, photo, etc...
    return {
      data: await this.populateFeedData(combinedData, user, jwToken, {
        sourceId: req.teamId || req.performerId || null
      }),
      total
    };
  }

  public async checkAuth(req: any, user: UserDto) {
    const { query } = req;
    if (!query.feedId) {
      throw new ForbiddenException();
    }
    if (user.roles && user.roles.indexOf('admin') > -1) {
      return true;
    }
    // check type video
    const feed = await this.feedModel.findById(query.feedId);
    if (!feed) throw new EntityNotFoundException();
    if (user._id.toString() === feed.fromSourceId.toString()) {
      return true;
    }

    // check schedule status
    if (feed.isSchedule && moment(feed.scheduleAt).isBefore(new Date())) {
      throw new ForbiddenException();
    }

    let isSubscribed = false;
    if (!feed.isSale) {
      // check subscription
      const subscribed = await this.subscriptionService.checkSubscribed(
        feed.fromSourceId,
        user._id
      );
      isSubscribed = !!subscribed;
      if (!isSubscribed) {
        throw new ForbiddenException();
      }
      return true;
    } if (feed.isSale) {
      if (!feed.price) {
        return true;
      }
      // check bought
      const bought = await this.paymentService.checkBought(feed, PurchaseItemType.FEED, user);
      if (!bought) {
        throw new ForbiddenException();
      }
      return true;
    }
    throw new ForbiddenException();
  }

  public async createPoll(payload: PollCreatePayload, user: UserDto) {
    const poll = new this.PollVoteModel({
      ...payload,
      createdBy: user.roles && user.roles.some((r: string) => r === 'admin' || r === 'sub-admin') && payload.performerId ? payload.performerId : user._id,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    await poll.save();
    return new PollDto(poll);
  }

  public async votePollFeed(pollId: string | Types.ObjectId, user: UserDto): Promise<any> {
    const poll = await this.PollVoteModel.findById(pollId);
    if (!poll || !poll.refId) {
      throw new EntityNotFoundException();
    }
    if (moment().isAfter(poll.expiredAt)) {
      throw new PollExpiredException();
    }
    const vote = await this.voteModel.findOne({
      targetSource: POLL_TARGET_SOURCE.FEED,
      refId: poll.refId,
      fromSourceId: user._id
    });

    if (vote) {
      throw new AlreadyVotedException();
    }

    const newVote = await this.voteModel.create({
      targetSource: POLL_TARGET_SOURCE.FEED,
      targetId: pollId,
      refId: poll.refId,
      fromSource: 'user',
      fromSourceId: user._id
    });
    await this.queueEventService.publish(
      VOTE_FEED_CHANNEL,
      {
        channel: VOTE_FEED_CHANNEL,
        eventName: EVENT.CREATED,
        data: newVote
      }
    );

    return { voted: true };
  }

  public async syncFeedsOnJoinTeam(performerId: string | Types.ObjectId, teamId: string | Types.ObjectId) {
    const feeds = await this.feedModel.find({
      fromSourceId: performerId,
      isAllTeam: true,
      status: STATUS.ACTIVE
    }).lean();

    if (!feeds.length) {
      return;
    }

    await Promise.all(feeds.map(async (feed) => {
      const exists = await this.feedSourceModel.exists({
        feedId: feed._id,
        sourceId: teamId,
        sourceType: 'team'
      });
      if (!exists) {
        await this.feedSourceModel.create({
          feedId: feed._id,
          sourceId: teamId,
          sourceType: 'team',
          isPinned: false,
          createdAt: new Date(),
          updatedAt: new Date()
        });
      }
    }));
  }

  public async syncFeedsOnLeaveTeam(performerId: string | Types.ObjectId, teamId: string | Types.ObjectId) {
    const feeds = await this.feedModel.find({
      fromSourceId: performerId
    }).select('_id').lean();

    const feedIds = feeds.map((f) => f._id);
    if (!feedIds.length) {
      return;
    }
    await this.feedSourceModel.deleteMany({
      feedId: { $in: feedIds },
      sourceId: teamId,
      sourceType: 'team'
    });
  }

  public async deleteFeedSourceByQuery(query: any) {
    return this.feedSourceModel.deleteMany(query);
  }
}
