import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { ObjectId } from 'mongodb';
import { QueueEventService } from 'src/kernel';
import { QueueEvent } from 'src/kernel/infras/queue/constants';
import { MailerService } from 'src/modules/mailer/services';
import { ConversationService, MessageService } from 'src/modules/message/services';
import { PerformerService } from 'src/modules/performer/services';
import { PerformerDto } from 'src/modules/performer/dtos';
import { Model } from 'mongoose';
import { ReferralModel } from 'src/modules/performer/models';
import { REFERRAL_PROVIDER } from 'src/modules/performer/providers';
import { randomString } from 'src/kernel/helpers/string.helper';
import { getPerformerLinkProps } from 'src/kernel/helpers/link.helper';
import {
  BOOSTER_GROUP_ACTION, BOOSTER_GROUP_EVENT, INVITE_BOOSTER_TO_JOIN_BOOSTER_GROUP_CHANNEL, INVITE_NEW_BOOSTER_TO_JOIN_BOOSTER_GROUP_CHANNEL
} from '../constants';
import { BoosterGroupService } from '../services';

const INVITE_BOOSTER_TO_JOIN_TOPIC = 'INVITE_BOOSTER_TO_JOIN_TOPIC';
const INVITE_NEW_USER_TO_JOIN_TOPIC = 'INVITE_NEW_USER_TO_JOIN_TOPIC';

@Injectable()
export class BoosterGroupListener {
  constructor(
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(forwardRef(() => ConversationService))
    private readonly conversationService: ConversationService,
    @Inject(forwardRef(() => MessageService))
    private readonly messageService: MessageService,
    private readonly queueEventService: QueueEventService,
    @Inject(forwardRef(() => MailerService))
    private readonly mailService: MailerService,
    @Inject(REFERRAL_PROVIDER)
    private readonly referralModel: Model<ReferralModel>,
    private readonly boosterGroupService: BoosterGroupService
  ) {
    this.queueEventService.subscribe(
      INVITE_BOOSTER_TO_JOIN_BOOSTER_GROUP_CHANNEL,
      INVITE_BOOSTER_TO_JOIN_TOPIC,
      this.handleInviteBoosterToJoin.bind(this)
    );
    this.queueEventService.subscribe(
      INVITE_NEW_BOOSTER_TO_JOIN_BOOSTER_GROUP_CHANNEL,
      INVITE_NEW_USER_TO_JOIN_TOPIC,
      this.handleSendNewUserToJoinMail.bind(this)
    );
  }

  private async generateReferralCode(length = 6): Promise<string> {
    let code;
    let isUnique = false;

    while (!isUnique) {
      code = randomString(length);
      // Check if code already exists
      // eslint-disable-next-line no-await-in-loop
      const existing = await this.referralModel.findOne({ code });
      if (!existing) {
        isUnique = true;
        break;
      }
    }
    return code;
  }

  public async handleInviteBoosterToJoin({ data: event }: QueueEvent<Record<string, any>>) {
    if (![BOOSTER_GROUP_EVENT.INVITE_TO_JOIN_BOOSTER_GROUP].includes(event.eventName)) {
      return;
    }
    const {
      userIds, performerId
    } = event.data;
    const performer = await this.performerService.findById(performerId);

    if (!performer || !userIds.length) {
      return;
    }

    await Promise.all([
      userIds.map((_id) => this.boosterGroupService.sendAcceptJoinEmailToUser(_id, performer).catch()),
      userIds.map((_id) => this.sendDMInviteToJoin(_id, performer).catch())
    ]);
  }

  async sendDMInviteToJoin(recipientId: ObjectId, performer: PerformerDto) {
    // Generate unique referral code
    const code = await this.generateReferralCode(6);
    if (!code) throw new Error('Failed to generate referral code');

    // Create referral record with the generated code
    const referral = await this.referralModel.create({
      userId: recipientId,
      code,
      sponsorId: performer._id,
      status: 'pending',
      sourceType: 'team'
    });
    const conversation = await this.conversationService.createPrivateConversation(
      { source: 'performer', sourceId: performer._id },
      { source: 'user', sourceId: recipientId }
    );
    if (conversation) {
      const { as } = getPerformerLinkProps(performer);
      const profileLink = `${process.env.USER_URL}${as}`;
      this.messageService.createPrivateMessage(
        conversation._id,
        {
          type: 'invitation',
          text: `${performer?.name || performer.username} has invited you to their <a href="${profileLink}" target="_bank">page on Booster</a>. Accept?`,
          buttons: [
            {
              label: 'Yes',
              action: BOOSTER_GROUP_ACTION.BOOSTER_ACCEPT_TO_JOIN,
              status: 'pending',
              payload: { inviteCode: referral.code }
            },
            {
              label: 'No',
              action: BOOSTER_GROUP_ACTION.BOOSTER_REJECT_TO_JOIN,
              status: 'pending',
              payload: { inviteCode: referral.code }
            }
          ],
          fileIds: []
        },
        { source: 'performer', sourceId: performer._id },
        ''
      );
    }
  }

  public async handleSendNewUserToJoinMail({ data: event }: QueueEvent<Record<string, any>>) {
    if (![BOOSTER_GROUP_EVENT.INVITE_NEW_USER_TO_JOIN_BOOSTER_GROUP].includes(event.eventName)) {
      return;
    }
    const {
      userIds, performerId
    } = event.data;
    const performer = await this.performerService.findById(performerId);

    if (!performer || !userIds.length) {
      return;
    }
    await Promise.all(
      userIds.map((_id) => this.boosterGroupService.sendInviteJoinEmailToNewUser(_id, performer).catch())
    );
  }
}
