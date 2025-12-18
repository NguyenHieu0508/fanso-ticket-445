import {
  Injectable, Inject, forwardRef, ForbiddenException,
  HttpException
} from '@nestjs/common';
import { EntityNotFoundException } from 'src/kernel';
import { Model, Types } from 'mongoose';
import { toObjectId } from 'src/kernel/helpers/string.helper';
import { UserSearchService, UserService } from 'src/modules/user/services';
import { PerformerService, PerformerSearchService } from 'src/modules/performer/services';
import { SubscriptionService } from 'src/modules/subscription/services/subscription.service';
import { UserDto } from 'src/modules/user/dtos';
import { PerformerDto } from 'src/modules/performer/dtos';
import { StreamDto } from 'src/modules/stream/dtos';
import { SocketUserService } from 'src/modules/socket/services/socket-user.service';
import { PerformerBlockService } from 'src/modules/block/services';
import { TeamService } from 'src/modules/team/services';
import { ConversationSearchPayload, ConversationUpdatePayload } from '../payloads';
import { ConversationDto } from '../dtos';
import { CONVERSATION_TYPE } from '../constants';
import { ConversationModel, NotificationMessageModel } from '../models';
import {
  CONVERSATION_MODEL_PROVIDER,
  NOTIFICATION_MESSAGE_MODEL_PROVIDER
} from '../providers';

export interface IRecipient {
  source: string;
  sourceId: Types.ObjectId;
}

@Injectable()
export class ConversationService {
  constructor(
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @Inject(forwardRef(() => UserSearchService))
    private readonly userSearchService: UserSearchService,
    @Inject(forwardRef(() => PerformerSearchService))
    private readonly performerSearchService: PerformerSearchService,
    @Inject(forwardRef(() => SubscriptionService))
    private readonly subscriptionService: SubscriptionService,
    @Inject(forwardRef(() => PerformerBlockService))
    private readonly performerBlockService: PerformerBlockService,
    @Inject(CONVERSATION_MODEL_PROVIDER)
    private readonly conversationModel: Model<ConversationModel>,
    private readonly socketService: SocketUserService,
    @Inject(NOTIFICATION_MESSAGE_MODEL_PROVIDER)
    private readonly notiticationMessageModel: Model<NotificationMessageModel>,
    @Inject(forwardRef(() => TeamService))
    private readonly teamService: TeamService
  ) { }

  public async findOne(params): Promise<ConversationModel> {
    const data = await this.conversationModel.findOne(params);
    return data;
  }

  public async find(params: any): Promise<ConversationModel[]> {
    return this.conversationModel.find(params);
  }

  public async deleteOne(id: string | Types.ObjectId): Promise<any> {
    return this.conversationModel.deleteOne({ _id: id });
  }

  public async createStreamConversation(stream: StreamDto, recipients = []) {
    return this.conversationModel.create({
      streamId: stream._id,
      performerId: stream.performerId,
      recipients: recipients || [],
      name: `${stream.type} stream session ${stream.sessionId}`,
      type: `stream_${stream.type}`,
      createdAt: new Date(),
      updatedAt: new Date()
    });
  }

  public async createPrivateConversation(
    sender: IRecipient,
    receiver: IRecipient
  ): Promise<ConversationDto> {
    if (receiver.source === 'performer') {
      const per = await this.performerService.findById(receiver.sourceId);
      if (per) {
        const [subscribed, team] = await Promise.all([
          this.subscriptionService.checkSubscribed(per._id, sender.sourceId),
          this.teamService.findOne({ memberIds: per._id })]);

        // allows coaches to text with athletes
        const ownerStringIds = team?.owners?.map((o) => o.toString()) || [];
        const isOwner = ownerStringIds.includes(sender.sourceId.toString());
        if (!subscribed && !isOwner) {
          throw new HttpException('Please subscribe to start conversation with this athlete', 400);
        }

        // Check if any team has disabled DMs
        const teams = await this.teamService.find({ memberIds: per._id });
        if (teams.some((t) => t.allowDMs === false)) {
          throw new ForbiddenException('Messaging is turned off for this athlete.');
        }
      }
    }
    let conversation = await this.conversationModel
      .findOne({
        type: CONVERSATION_TYPE.PRIVATE,
        recipients: {
          $all: [
            {
              source: sender.source,
              sourceId: toObjectId(sender.sourceId)
            },
            {
              source: receiver.source,
              sourceId: toObjectId(receiver.sourceId)
            }
          ]
        }
      })
      .lean()
      .exec();
    if (!conversation) {
      conversation = await this.conversationModel.create({
        type: CONVERSATION_TYPE.PRIVATE,
        recipients: [sender, receiver],
        createdBy: sender.source,
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }

    // TODO - define DTO?
    const dto = new ConversationDto(conversation);
    dto.totalNotSeenMessages = 0;
    if (receiver.source === 'performer') {
      const per = await this.performerService.findById(receiver.sourceId);
      if (per) {
        dto.recipientInfo = new PerformerDto(per).toResponse(false);
        const subscribed = await this.subscriptionService.checkSubscribed(
          per._id,
          sender.sourceId
        );
        dto.isSubscribed = !!subscribed;
      }
    }
    if (receiver.source === 'user') {
      dto.isSubscribed = true;
      const user = await this.userService.findById(receiver.sourceId);
      if (user) dto.recipientInfo = new UserDto(user).toResponse(false);
    }
    return dto;
  }

  public async adminCreatePrivateConversation(
    sender: IRecipient,
    receiver: IRecipient
  ): Promise<ConversationDto> {
    let conversation = await this.conversationModel
      .findOne({
        type: CONVERSATION_TYPE.PRIVATE,
        recipients: {
          $all: [
            {
              source: sender.source,
              sourceId: toObjectId(sender.sourceId)
            },
            {
              source: receiver.source,
              sourceId: toObjectId(receiver.sourceId)
            }
          ]
        }
      })
      .lean()
      .exec();
    if (!conversation) {
      conversation = await this.conversationModel.create({
        type: CONVERSATION_TYPE.PRIVATE,
        recipients: [sender, receiver],
        createdBy: sender.source,
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }

    // TODO - define DTO?
    const dto = new ConversationDto(conversation);
    dto.totalNotSeenMessages = 0;
    if (receiver.source === 'performer') {
      const per = await this.performerService.findById(receiver.sourceId);
      if (per) {
        dto.recipientInfo = new PerformerDto(per).toResponse(false);
        const subscribed = await this.subscriptionService.checkSubscribed(
          per._id,
          sender.sourceId
        );
        dto.isSubscribed = !!subscribed;
      }
    }
    if (receiver.source === 'user') {
      dto.isSubscribed = true;
      const user = await this.userService.findById(receiver.sourceId);
      if (user) dto.recipientInfo = new UserDto(user).toResponse(false);
    }
    return dto;
  }

  public async updateConversationName(id: string, user: UserDto, payload: ConversationUpdatePayload) {
    const conversation = await this.conversationModel.findById(id);
    if (!conversation) throw new EntityNotFoundException();
    if (`${conversation.performerId}` !== `${user._id}`) throw new ForbiddenException();
    conversation.name = payload.name;
    await conversation.save();
    if (conversation.streamId) {
      await this.socketService.emitToRoom(`conversation-${conversation.type}-${conversation._id}`, 'change-stream-info', { conversation });
    }
    return conversation;
  }

  public async getList(
    req: ConversationSearchPayload,
    sender: IRecipient,
    countryCode?: string
  ): Promise<any> {
    let query = {
      recipients: {
        $elemMatch: {
          source: sender.source,
          sourceId: toObjectId(sender.sourceId)
        }
      }
    } as any;
    // must be the first
    if (req.keyword) {
      let usersSearch = null;
      if (sender.source === 'user') {
        usersSearch = await this.performerSearchService.searchByKeyword({ q: req.keyword } as any);
        if (usersSearch && usersSearch.length) {
          const pIds = usersSearch.map((u) => u._id);
          const teams = await this.teamService.find({ memberIds: { $in: pIds } });
          const blockedPerformerIds = new Set();
          teams.forEach((t) => {
            if (t.allowDMs === false) {
              t.memberIds.forEach((mId) => blockedPerformerIds.add(mId.toString()));
            }
          });
          usersSearch = usersSearch.filter((u) => !blockedPerformerIds.has(u._id.toString()));
        }
      }
      if (sender.source === 'performer') {
        usersSearch = await this.userSearchService.searchByKeyword({ q: req.keyword } as any);
      }
      const Ids = usersSearch ? usersSearch.map((u) => u._id) : [];
      query = {
        $and: [{
          recipients: {
            $elemMatch: {
              source: sender.source === 'user' ? 'performer' : 'user',
              sourceId: { $in: Ids }
            }
          }
        },
        {
          recipients: {
            $elemMatch: {
              source: sender.source,
              sourceId: toObjectId(sender.sourceId)
            }
          }
        }]
      };
    }

    if (req.type) {
      query.type = req.type;
    }

    const [data, total] = await Promise.all([
      this.conversationModel
        .find(query)
        .lean()
        .limit(req.limit)
        .skip(req.offset)
        .sort({ lastMessageCreatedAt: -1, updatedAt: -1 }),
      this.conversationModel.countDocuments(query)
    ]);

    const conversations = data.map((d) => new ConversationDto(d));
    const recipientIds = conversations.map((c) => {
      const re = c.recipients.find(
        (rep) => rep.sourceId.toString() !== sender.sourceId.toString()
      );
      if (re) {
        return re.sourceId;
      }
      return null;
    });
    const conversationIds = data.map((d) => d._id);
    let subscriptions = [];
    let blockedUsers = null;
    let blockCountries = [];
    const [notifications] = await Promise.all([
      this.notiticationMessageModel.find({
        conversationId: { $in: conversationIds },
        recipientId: sender.sourceId
      })
    ]);
    const [performers, users] = await Promise.all([
      this.performerService.findByIds(recipientIds),
      this.userService.findByIds(recipientIds)
    ]);
    const recipients = [...(performers || []), ...(users || [])];
    if (sender.source === 'user') {
      if (recipients) {
        const pIds = recipients.map((p) => p._id);
        subscriptions = await this.subscriptionService.findSubscriptionList({
          performerId: { $in: pIds },
          userId: sender.sourceId,
          expiredAt: { $gt: new Date() }
        });
        blockCountries = await this.performerBlockService.findBlockCountriesByQuery({ sourceId: { $in: pIds } });
        blockedUsers = await this.performerBlockService.listByQuery({ sourceId: { $in: pIds }, targetId: sender.sourceId });
      }
    }

    conversations.forEach((conversation: ConversationDto) => {
      const recipient = conversation.recipients.find((rep) => `${rep.sourceId}` !== `${sender.sourceId}`);
      if (recipient) {
        // eslint-disable-next-line no-param-reassign
        conversation.isSubscribed = sender.source === 'performer';
        const recipientInfo = recipients.find((r) => `${r._id}` === `${recipient.sourceId}`);
        if (recipientInfo) {
          // eslint-disable-next-line no-param-reassign
          conversation.recipientInfo = recipient.source === 'user' ? new UserDto(recipientInfo).toResponse() : new PerformerDto(recipientInfo).toResponse();
          if (sender.source === 'user') {
            let isBlocked = false;
            if (blockedUsers.length) {
              const isBlockedUser = blockedUsers.find((s) => `${s.sourceId}` === `${recipient.sourceId}`);
              isBlocked = !!isBlockedUser;
            }
            if (countryCode && !isBlocked) {
              const isBlockeCountry = blockCountries.find((b) => `${b.sourceId}` === `${recipient.sourceId}` && b.countryCodes.includes(countryCode));
              isBlocked = !!isBlockeCountry;
            }
            const isSubscribed = subscriptions.find((s) => `${s.performerId}` === `${recipientInfo._id}`);
            // eslint-disable-next-line no-param-reassign
            conversation.isSubscribed = !!isSubscribed;
            // eslint-disable-next-line no-param-reassign
            conversation.isBlocked = !!isBlocked;
          }
        }
        // eslint-disable-next-line no-param-reassign
        conversation.totalNotSeenMessages = 0;
        if (notifications.length) {
          const conversationNotifications = notifications.find(
            (n) => n.conversationId.toString() === conversation._id.toString()
          );
          // eslint-disable-next-line no-param-reassign
          conversation.totalNotSeenMessages = conversationNotifications?.totalNotReadMessage || 0;
        }
      }
    });

    return {
      data: conversations,
      total
    };
  }

  public async findById(id: string | Types.ObjectId) {
    const conversation = await this.conversationModel.findById(id);
    return conversation;
  }

  public async findPerformerPublicConversation(performerId: string | Types.ObjectId) {
    const data = await this.conversationModel
      .findOne({
        type: `stream_${CONVERSATION_TYPE.PUBLIC}`,
        performerId
      })
      .lean()
      .exec();
    return data;
  }

  public async getPrivateConversationByStreamId(streamId: string | Types.ObjectId) {
    const conversation = await this.conversationModel.findOne({ streamId });
    if (!conversation) {
      throw new EntityNotFoundException();
    }
    return new ConversationDto(conversation);
  }

  public async addRecipient(
    conversationId: string | Types.ObjectId,
    recipient: IRecipient
  ) {
    await this.conversationModel.updateOne({ _id: conversationId }, { $addToSet: { recipients: recipient } });
  }

  public async findByStreamIds(ids) {
    return this.conversationModel.find({ streamId: { $in: ids } }).lean();
  }
}
