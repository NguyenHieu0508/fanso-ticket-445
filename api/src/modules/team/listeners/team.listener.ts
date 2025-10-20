import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { ObjectId } from 'mongodb';
import { QueueEventService } from 'src/kernel';
import { QueueEvent } from 'src/kernel/infras/queue/constants';
import { MailerService } from 'src/modules/mailer/services';
import { ConversationService, MessageService } from 'src/modules/message/services';
import { PerformerService } from 'src/modules/performer/services';
import {
  INVITE_JOIN_TEAM_CHANNEL, TEAM_REFERRAL_CHANNEL, TEAM_EVENT, INVITE_JOIN_TEAM_TO_PARENT_CHANNEL
} from 'src/modules/team/constants';
import { PerformerDto } from 'src/modules/performer/dtos';
import { Model } from 'mongoose';
import { ReferralModel } from 'src/modules/performer/models';
import { REFERRAL_PROVIDER } from 'src/modules/performer/providers';
import { randomString } from 'src/kernel/helpers/string.helper';
import { TeamDto } from '../dtos';
import { TeamService } from '../services';

const INVITE_JOIN_TEAM_TOPIC = 'INVITE_JOIN_TEAM_TOPIC';
const TEAM_REFERRAL_TOPIC = 'TEAM_REFERRAL_TOPIC';
const INVITE_JOIN_TEAM_TO_PARENT_TOPIC = 'INVITE_JOIN_TEAM_TO_PARENT_TOPIC';

@Injectable()
export class TeamListener {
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
    @Inject(forwardRef(() => TeamService))
    private readonly teamService: TeamService,
    @Inject(REFERRAL_PROVIDER)
    private readonly referralModel: Model<ReferralModel>
  ) {
    this.queueEventService.subscribe(
      INVITE_JOIN_TEAM_CHANNEL,
      INVITE_JOIN_TEAM_TOPIC,
      this.handleInviteJoinTeam.bind(this)
    );
    this.queueEventService.subscribe(
      INVITE_JOIN_TEAM_TO_PARENT_CHANNEL,
      INVITE_JOIN_TEAM_TO_PARENT_TOPIC,
      this.handleInviteJoinTeamToParent.bind(this)
    );
    this.queueEventService.subscribe(
      TEAM_REFERRAL_CHANNEL,
      TEAM_REFERRAL_TOPIC,
      this.handleSendReferralTeamMail.bind(this)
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

  public async handleInviteJoinTeam({ data: event }: QueueEvent<Record<string, any>>) {
    if (![TEAM_EVENT.INVITE_JOIN_TEAM].includes(event.eventName)) {
      return;
    }
    const {
      performerIds, teamId, managerId
    } = event.data;
    if (!performerIds?.length) return;
    const [team, inviter] = await Promise.all([
      this.teamService.findById(teamId),
      this.performerService.findById(managerId)
    ]);
    if (!team || !inviter) {
      return;
    }

    await Promise.all([
      // performerIds.map((id) => this.sendDMInviteJoinTeam(id, inviter, new TeamDto(team))),
      performerIds.map((id) => this.performerService.sendAcceptJoinTeamEmailToPerformer(id, teamId, managerId))
    ]);
  }

  public async handleInviteJoinTeamToParent({ data: event }: QueueEvent<Record<string, any>>) {
    if (![TEAM_EVENT.INVITE_JOIN_TEAM_TO_PARENT].includes(event.eventName)) {
      return;
    }
    const {
      performerIds, teamId, managerId
    } = event.data;
    if (!performerIds?.length) return;
    const coachRole = await this.teamService.findCoachRoleByTeamId(teamId);
    await Promise.all([
      performerIds.map((id) => this.performerService.sendAcceptJoinTeamEmailToParent(id, teamId, coachRole?.userId || managerId))
    ]);
  }

  async sendDMInviteJoinTeam(recipientId: ObjectId, inviter: PerformerDto, team: TeamDto) {
    const conversation = await this.conversationService.adminCreatePrivateConversation({ sourceId: inviter._id, source: 'performer' }, { sourceId: recipientId, source: 'performer' });
    // Generate unique referral code
    const referralCode = await this.generateReferralCode(6);
    if (!referralCode) throw new Error('Failed to generate referral code');

    // Create referral record with the generated code
    const referral = await this.referralModel.create({
      userId: recipientId,
      teamId: team._id,
      code: referralCode,
      sponsorId: inviter._id,
      status: 'pending',
      sourceType: 'team'
    });
    // const inviteCode = await this.
    if (conversation) {
      this.messageService.createPrivateMessage(
        conversation._id,
        {
          type: 'invitation',
          text: `${inviter.name} invited you to join ${team.name}. Accept?`,
          buttons: [
            {
              label: 'Yes',
              action: 'accept-team-invitation',
              status: 'pending',
              payload: { inviteCode: referral.code }
            },
            {
              label: 'No',
              action: 'decline-team-invitation',
              status: 'pending',
              payload: { inviteCode: referral.code }
            }
          ],
          fileIds: []
        },
        { source: 'performer', sourceId: inviter._id },
        ''
      );
    }
  }

  public async handleSendReferralTeamMail({ data: event }: QueueEvent<Record<string, any>>) {
    if (![TEAM_EVENT.TEAM_REFERRAL].includes(event.eventName)) {
      return;
    }
    const {
      performerIds, teamId, managerId, options
    } = event.data;
    if (!teamId || !managerId || !performerIds.length) {
      return;
    }
    await Promise.all(
      performerIds.map((id) => this.performerService.sendInviteJoinTeamEmailToNewPerformer(id, teamId, managerId, options).catch())
    );
  }
}
