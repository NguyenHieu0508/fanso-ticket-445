import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { flattenDeep, uniq } from 'lodash';
import { Model, ObjectId } from 'mongoose';
import { QueueEventService } from 'src/kernel';
import { EVENT } from 'src/kernel/constants';
import { QueueEvent } from 'src/kernel/infras/queue/constants';
import { PERFORMER_FEED_CHANNEL } from 'src/modules/feed/constants';
import { FollowService } from 'src/modules/follow/services/follow.service';
import { MailerService } from 'src/modules/mailer';
import { PHOTO_STATUS, PRODUCT_STATUS, VIDEO_STATUS } from 'src/modules/performer-assets/constants';
import {
  PERFORMER_COUNT_VIDEO_CHANNEL,
  PERFORMER_PHOTO_CHANNEL,
  PERFORMER_PRODUCT_CHANNEL
} from 'src/modules/performer-assets/services';
import { SUBSCRIPTION_STATUS } from 'src/modules/subscription/constants';
import { SubscriptionService } from 'src/modules/subscription/services/subscription.service';
import { UserService } from 'src/modules/user/services';
import { TeamService } from 'src/modules/team/services';
import { SettingService } from 'src/modules/settings/services';
import { SETTING_KEYS } from 'src/modules/settings/constants';
import { FEED_PROVIDER, FEED_SOURCE_PROVIDER } from 'src/modules/feed/providers';
import { FeedModel, FeedSourceModel } from 'src/modules/feed/models';
import { toObjectId } from 'src/kernel/helpers/string.helper';
import { PerformerModel } from '../models';
import { PERFORMER_MODEL_PROVIDER } from '../providers';

const HANDLE_PHOTO_COUNT_FOR_PERFORMER = 'HANDLE_PHOTO_COUNT_FOR_PERFORMER';
const HANDLE_VIDEO_COUNT_FOR_PERFORMER = 'HANDLE_VIDEO_COUNT_FOR_PERFORMER';
const HANDLE_PRODUCT_COUNT_FOR_PERFORMER = 'HANDLE_PRODUCT_COUNT_FOR_PERFORMER';
const HANDLE_FEED_COUNT_FOR_PERFORMER = 'HANDLE_FEED_COUNT_FOR_PERFORMER';

@Injectable()
export class PerformerAssetsListener {
  constructor(
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @Inject(forwardRef(() => SubscriptionService))
    private readonly subscriptionService: SubscriptionService,
    @Inject(forwardRef(() => FollowService))
    private readonly followService: FollowService,
    @Inject(PERFORMER_MODEL_PROVIDER)
    private readonly performerModel: Model<PerformerModel>,
    @Inject(forwardRef(() => TeamService))
    private readonly teamService: TeamService,
    @Inject(FEED_PROVIDER)
    private readonly feedModel: Model<FeedModel>,
    @Inject(FEED_SOURCE_PROVIDER)
    private readonly feedSourceModel: Model<FeedSourceModel>,
    private readonly mailerService: MailerService,
    private readonly queueEventService: QueueEventService
  ) {
    this.queueEventService.subscribe(
      PERFORMER_COUNT_VIDEO_CHANNEL,
      HANDLE_VIDEO_COUNT_FOR_PERFORMER,
      this.handleVideoCount.bind(this)
    );

    this.queueEventService.subscribe(
      PERFORMER_PHOTO_CHANNEL,
      HANDLE_PHOTO_COUNT_FOR_PERFORMER,
      this.handlePhotoCount.bind(this)
    );

    this.queueEventService.subscribe(
      PERFORMER_PRODUCT_CHANNEL,
      HANDLE_PRODUCT_COUNT_FOR_PERFORMER,
      this.handleProductCount.bind(this)
    );

    this.queueEventService.subscribe(
      PERFORMER_FEED_CHANNEL,
      HANDLE_FEED_COUNT_FOR_PERFORMER,
      this.handleFeedCount.bind(this)
    );
  }

  public async handlePhotoCount({ data: event }: QueueEvent<Record<string, any>>) {
    const { eventName } = event;
    if (![EVENT.CREATED, EVENT.DELETED, EVENT.UPDATED].includes(eventName)) {
      return;
    }
    const { performerId, status, oldStatus } = event.data;
    let increase = 0;

    switch (eventName) {
      case EVENT.CREATED:
        if (status === PHOTO_STATUS.ACTIVE) increase = 1;
        break;
      case EVENT.UPDATED:
        if (
          oldStatus !== PHOTO_STATUS.ACTIVE
          && status === PHOTO_STATUS.ACTIVE
        ) increase = 1;
        if (
          oldStatus === PHOTO_STATUS.ACTIVE
          && status !== PHOTO_STATUS.ACTIVE
        ) increase = -1;
        break;
      case EVENT.DELETED:
        if (status === PHOTO_STATUS.ACTIVE) increase = -1;
        break;
      default:
        break;
    }

    if (increase) {
      await this.performerModel.updateOne(
        { _id: performerId },
        {
          $inc: {
            'stats.totalPhotos': increase
          }
        }
      );
    }
  }

  public async handleVideoCount({ data: event }: QueueEvent<Record<string, any>>) {
    const { eventName } = event;
    if (![EVENT.CREATED, EVENT.DELETED, EVENT.UPDATED].includes(eventName)) {
      return;
    }
    const {
      performerId, status, oldStatus, _id: videoId, user
    } = event.data;
    let increase = 0;

    switch (eventName) {
      case EVENT.CREATED:
        if (status === VIDEO_STATUS.ACTIVE) increase = 1;
        break;
      case EVENT.UPDATED:
        if (
          oldStatus !== VIDEO_STATUS.ACTIVE
          && status === VIDEO_STATUS.ACTIVE
        ) increase = 1;
        if (
          oldStatus === VIDEO_STATUS.ACTIVE
          && status !== VIDEO_STATUS.ACTIVE
        ) increase = -1;
        break;
      case EVENT.DELETED:
        if (status === VIDEO_STATUS.ACTIVE) increase = -1;
        break;
      default:
        break;
    }
    if (increase) {
      await this.performerModel.updateOne(
        { _id: performerId },
        {
          $inc: {
            'stats.totalVideos': increase
          }
        }
      );
    }
    if (increase === -1) {
      if (user?.roles.includes('admin')) {
        await this.handleDeleteMailer('video', videoId, performerId);
      }
    }
    // if (increase === 1) {
    //   await this.handleNewMailer('video', videoId, performerId);
    // }
  }

  public async handleProductCount({ data: event }: QueueEvent<Record<string, any>>) {
    const { eventName } = event;
    if (![EVENT.CREATED, EVENT.DELETED, EVENT.UPDATED].includes(eventName)) {
      return;
    }
    const {
      performerId, status, oldStatus, count, _id: productId, user
    } = event.data;
    if (count) {
      await this.performerModel.updateOne(
        { _id: performerId },
        {
          $inc: {
            'stats.totalProducts': count
          }
        }
      );
      return;
    }
    let increase = 0;

    switch (eventName) {
      case EVENT.CREATED:
        if (status === PRODUCT_STATUS.ACTIVE) increase = 1;
        break;
      case EVENT.UPDATED:
        if (
          oldStatus !== PRODUCT_STATUS.ACTIVE
          && status === PRODUCT_STATUS.ACTIVE
        ) increase = 1;
        if (
          oldStatus === PRODUCT_STATUS.ACTIVE
          && status !== PRODUCT_STATUS.ACTIVE
        ) increase = -1;
        break;
      case EVENT.DELETED:
        if (status === PRODUCT_STATUS.ACTIVE) increase = -1;
        break;
      default:
        break;
    }
    if (increase) {
      await this.performerModel.updateOne(
        { _id: performerId },
        {
          $inc: {
            'stats.totalProducts': increase
          }
        }
      );
    }

    if (increase === -1) {
      if (user?.roles.includes('admin')) {
        await this.handleDeleteMailer('product', productId, performerId);
      }
    }
    // if (increase === 1) {
    //   await this.handleNewMailer('product', productId, performerId);
    // }
  }

  public async handleFeedCount({ data: event }: QueueEvent<Record<string, any>>) {
    const { eventName } = event;
    if (![EVENT.CREATED, EVENT.UPDATED, EVENT.DELETED].includes(eventName)) {
      return;
    }
    const {
      fromSourceId, count, status, oldStatus, _id: feedId, user
    } = event.data;
    if (count) {
      await this.performerModel.updateOne(
        { _id: fromSourceId },
        {
          $inc: {
            'stats.totalFeeds': count
          }
        }
      );
      return;
    }
    let increase = 0;

    switch (eventName) {
      case EVENT.CREATED:
        if (status === PRODUCT_STATUS.ACTIVE) increase = 1;
        break;
      case EVENT.UPDATED:
        if (
          oldStatus !== PRODUCT_STATUS.ACTIVE
          && status === PRODUCT_STATUS.ACTIVE
        ) increase = 1;
        if (
          oldStatus === PRODUCT_STATUS.ACTIVE
          && status !== PRODUCT_STATUS.ACTIVE
        ) increase = -1;
        break;
      case EVENT.DELETED:
        if (status === PRODUCT_STATUS.ACTIVE) increase = -1;
        break;
      default:
        break;
    }
    if (increase) {
      await this.performerModel.updateOne(
        { _id: fromSourceId },
        {
          $inc: {
            'stats.totalFeeds': increase
          }
        }
      );
    }
    if (increase === -1) {
      if (user?.roles.includes('admin')) {
        await this.handleDeleteMailer('post', feedId, fromSourceId);
      }
    }
    if (increase === 1) {
      await this.handleNewMailer('post', feedId, fromSourceId);
    }
  }

  private async handleDeleteMailer(contentType: string, description: string, performerId) {
    const performer = await this.performerModel.findById(performerId);
    performer && await this.mailerService.send({
      subject: 'Content was deleted',
      to: performer?.email,
      data: {
        contentType,
        description
      },
      template: 'performer-content-deleted'
    });
  }

  private async handleNewMailer(contentType: string, contentId: ObjectId, performerId: ObjectId) {
    if (contentType !== 'post') return;
    const isEnabled = SettingService.getValueByKey(SETTING_KEYS.EMAIL_NOTIFICATION_NEW_POST);
    if (!isEnabled) return;

    const [performer, feed, feedSources] = await Promise.all([
      this.performerModel.findById(performerId),
      this.feedModel.findById(contentId),
      this.feedSourceModel.find({ feedId: contentId, sourceType: 'team' })
    ]);
    if (!performer || !feed) return;

    const [subscriptions, follows, athleteTeams] = await Promise.all([
      this.subscriptionService.findSubscriptionList({ performerId, status: SUBSCRIPTION_STATUS.ACTIVE, expiredAt: { $gt: new Date() } }),
      this.followService.find({ followingId: toObjectId(performerId as any) }),
      this.teamService.find({ $or: [{ memberIds: toObjectId(performerId as any) }, { owners: toObjectId(performerId as any) }] })
    ]);

    let targetTeamIds = [];
    if (feed.isAllTeam) {
      targetTeamIds = athleteTeams.map((t) => t._id);
    } else {
      targetTeamIds = feedSources.map((fs) => fs.sourceId);
    }

    const teamSubscriptions = targetTeamIds.length ? await this.subscriptionService.findSubscriptionList({
      teamId: { $in: targetTeamIds },
      status: SUBSCRIPTION_STATUS.ACTIVE,
      expiredAt: { $gt: new Date() }
    }) : [];

    const userIds = uniq(flattenDeep([
      subscriptions.map((s) => `${s.userId}`),
      follows.map((f) => `${f.followerId}`),
      teamSubscriptions.map((s) => `${s.userId}`)
    ]));

    const users = await this.userService.findByIds(userIds);

    await users.reduce(async (cb, user) => {
      await cb;
      user?.email && await this.mailerService.send({
        subject: 'New content',
        to: user?.email,
        data: {
          link: `${process.env.USER_URL}/${contentType}/${contentId}`,
          contentType,
          userName: user?.name || user?.username,
          performerName: performer?.name || performer?.username
        },
        template: 'user-new-content'
      });
    }, Promise.resolve());
  }
}
