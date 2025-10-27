import {
  BadRequestException, Inject, Injectable, forwardRef
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { ROLE_USER, STATUS_ACTIVE } from 'src/modules/user/constants';
import { randomString } from 'src/kernel/helpers/string.helper';
import { REFERRAL_PROVIDER } from 'src/modules/performer/providers';
import { ReferralModel } from 'src/modules/performer/models';
import { SettingService } from 'src/modules/settings';
import { SETTING_KEYS } from 'src/modules/settings/constants';
import { TwilioService } from 'src/modules/twilio/services/twilio.service';
import { MailerService } from 'src/modules/mailer';
import { getConfig, QueueEventService } from 'src/kernel';
import { PerformerDto } from 'src/modules/performer/dtos';
import { MessageService } from 'src/modules/message/services';
import { UserDto } from 'src/modules/user/dtos';
import { getPerformerLinkProps } from 'src/kernel/helpers/link.helper';
import {
  BOOSTER_GROUP_ACTION, BOOSTER_GROUP_EVENT, INVITE_BOOSTER_TO_JOIN_BOOSTER_GROUP_CHANNEL, INVITE_NEW_BOOSTER_TO_JOIN_BOOSTER_GROUP_CHANNEL
} from '../constants';
import { AddBoosterGroupPayload, BoosterResponseJoinPayload } from '../payloads';
import { BoosterGroup } from '../schemas';
import { PerformerService } from '../../performer/services';
import { UserService } from '../../user/services';
import { BoosterGroupDto } from '../dtos';

@Injectable()
export class BoosterGroupService {
  constructor(
    @InjectModel(BoosterGroup.name) private boosterGroupModel: Model<BoosterGroup>,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @Inject(REFERRAL_PROVIDER)
    private readonly referralModel: Model<ReferralModel>,
    private readonly twilioService: TwilioService,
    private readonly mailerService: MailerService,
    private readonly queueEventService: QueueEventService,
    private readonly messageService: MessageService
  ) { }

  public async find(query) {
    const data = await this.boosterGroupModel.find(query);
    return data;
  }

  public async deleteOne(query: any) {
    await this.boosterGroupModel.deleteOne(query);
  }

  public async findBySourceId(sourceId: string | Types.ObjectId): Promise<BoosterGroupDto> {
    const boosterGroup = await this.boosterGroupModel.findOne({ sourceId }).lean();
    const nonValue = {
      boosters: [],
      pendingBoosters: [],
      virtualBoosters: []
    };
    if (!boosterGroup) return new BoosterGroupDto(nonValue);

    const boosterDto = new BoosterGroupDto(boosterGroup);
    const [boosters, pendingBoosters, virtualBoosters] = await Promise.all([
      this.userService.findByIds(boosterGroup.boosterIds),
      this.userService.findByIds(boosterGroup.pendingBoosterIds),
      this.userService.findByIds(boosterGroup.virtualBoosterIds)
    ]);

    boosterDto.boosters = await this.userService.populateData(boosters, sourceId);
    boosterDto.pendingBoosters = await this.userService.populateData(pendingBoosters, sourceId);
    boosterDto.virtualBoosters = await this.userService.populateData(virtualBoosters, sourceId);

    return boosterDto;
  }

  public async addBoosters(sourceId: string | Types.ObjectId, payload: AddBoosterGroupPayload) {
    const { boostersPayload, emailToUser } = payload;
    const pendingBoosterIds: Types.ObjectId[] = [];
    const userEmailExists: string[] = [];
    const virtualBoosterIds: Types.ObjectId[] = [];
    const emails = boostersPayload.map((b) => b.email);

    const performers = await this.performerService.find({ email: { $in: emails } });
    // eslint-disable-next-line no-restricted-syntax
    for (const performer of performers) {
      if (performer) {
        throw new BadRequestException(`Email ${performer.email} is Athlete, please enter another email!`);
      }
    }

    const users = await this.userService.find({ email: { $in: emails } });
    // eslint-disable-next-line no-restricted-syntax
    for (const user of users) {
      // eslint-disable-next-line no-await-in-loop
      const existed = await this.boosterGroupModel.findOne(
        {
          sourceId,
          $or: [
            { boosterIds: user._id },
            { pendingBoosterIds: user._id },
            { virtualBoosterIds: user._id }
          ]
        }
      );
      if (existed) {
        throw new BadRequestException(`Booster with email ${user.email} has been added!`);
      }
      pendingBoosterIds.push(user._id);
      userEmailExists.push(user.email);
    }

    const newUsers = boostersPayload
      .filter((b) => !userEmailExists.includes(b.email))
      .map((b) => ({
        ...b,
        balance: 0,
        status: STATUS_ACTIVE,
        roles: [ROLE_USER],
        isVirtual: true,
        createdAt: new Date(),
        updatedAt: new Date()
      }));

    let insertedVirtualUsers = [];
    if (newUsers.length > 0) {
      insertedVirtualUsers = await this.userService.insertMany(newUsers) || [];
      virtualBoosterIds.push(...insertedVirtualUsers.map((p) => p._id));
    }

    let insertedUserExists = [];
    if (userEmailExists.length > 0) {
      insertedUserExists = await this.userService.find({ email: { $in: userEmailExists } }) || [];
    }

    const boosterGroup = await this.boosterGroupModel.findOne({ sourceId });
    if (!boosterGroup) {
      await this.boosterGroupModel.create({
        sourceId,
        pendingBoosterIds,
        virtualBoosterIds
      });
    } else {
      await this.boosterGroupModel.updateOne(
        { sourceId },
        { $addToSet: { virtualBoosterIds: { $each: virtualBoosterIds }, pendingBoosterIds: { $each: pendingBoosterIds } } }
      );
    }

    await this.queueEventService.publish(
      INVITE_BOOSTER_TO_JOIN_BOOSTER_GROUP_CHANNEL,
      {
        channel: INVITE_BOOSTER_TO_JOIN_BOOSTER_GROUP_CHANNEL,
        eventName: BOOSTER_GROUP_EVENT.INVITE_TO_JOIN_BOOSTER_GROUP,
        data: {
          userIds: pendingBoosterIds,
          performerId: sourceId
        }
      }
    );

    if (emailToUser) {
      await this.queueEventService.publish(
        INVITE_NEW_BOOSTER_TO_JOIN_BOOSTER_GROUP_CHANNEL,
        {
          channel: INVITE_NEW_BOOSTER_TO_JOIN_BOOSTER_GROUP_CHANNEL,
          eventName: BOOSTER_GROUP_EVENT.INVITE_NEW_USER_TO_JOIN_BOOSTER_GROUP,
          data: {
            userIds: virtualBoosterIds,
            performerId: sourceId
          }
        }
      );
    }
    return [...insertedUserExists, ...insertedVirtualUsers];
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

  public async sendAcceptJoinEmailToUser(userId: string | Types.ObjectId, performer: PerformerDto) {
    const user = await this.userService.findById(userId);
    if (!user) throw new Error('User not found');

    // Generate unique referral code
    const code = await this.generateReferralCode(6);

    // Create referral record with the generated code
    const referral = await this.referralModel.create({
      userId,
      code,
      sponsorId: performer._id,
      type: 'invite-exists-user',
      status: 'pending',
      sourceType: 'booster-group'
    });

    if (!referral) throw new Error('Failed to create referral record');
    const { as } = getPerformerLinkProps(performer);

    const profileLink = `${process.env.USER_URL}${as}`;
    const inviteLink = new URL(`booster-group/join-email/success?invite=${referral.code}`, getConfig('app').baseUrl).href;
    const twilioEnabled = SettingService.getValueByKey(SETTING_KEYS.TWILIO_SMS_ENABLED);
    if (twilioEnabled && user?.phone) {
      try {
        const body = `${performer?.name || performer.username} has invited you to their ${profileLink}.
      From there, you can support their team.
      Click here ${inviteLink}.`;
        await this.twilioService.sendTwilioSms(body, user.phone);
      } catch (err) { /* empty */ }
    }
    await this.mailerService.send({
      subject: `Support ${performer?.name || performer.username} on Booster`,
      to: user.email,
      senderName: performer?.name || performer.username || 'Athlete\'s',
      data: {
        performerName: performer?.name || performer.username,
        profileLink,
        inviteLink
      },
      template: 'invite-user-to-join-booster-group'
    });
    return referral;
  }

  public async sendInviteJoinEmailToNewUser(userId: string | Types.ObjectId, performer: PerformerDto) {
    const user = await this.userService.findById(userId);
    if (!user) throw new Error('User not found');

    // Generate unique referral code
    const code = await this.generateReferralCode(6);

    // Create referral record with the generated code
    const referral = await this.referralModel.create({
      userId: user._id,
      code,
      sponsorId: performer._id,
      status: 'pending',
      sourceType: 'booster-group'
    });

    if (!referral) throw new Error('Failed to create referral record');
    const { as } = getPerformerLinkProps(performer);

    const profileLink = `${process.env.USER_URL}${as}`;
    const inviteLink = `${process.env.DOMAIN}/auth/booster-register?invite=${referral.code}`;
    const twilioEnabled = SettingService.getValueByKey(SETTING_KEYS.TWILIO_SMS_ENABLED);
    if (twilioEnabled && user?.phone) {
      try {
        const body = `${performer?.name || performer.username} has invited you to their ${profileLink}.
      From there, you can support their team.
      Click here ${inviteLink}.`;
        await this.twilioService.sendTwilioSms(body, user.phone);
      } catch (err) { /* empty */ }
    }
    await this.mailerService.send({
      subject: `Support ${performer?.name || performer.username} on Booster`,
      to: user.email,
      senderName: performer?.name || performer.username || 'Athlete\'s',
      data: {
        performerName: performer?.name || performer.username,
        profileLink,
        inviteLink
      },
      template: 'send-invite-join-booster-group-to-new-user'
    });

    return referral;
  }

  public async dmJoinResponse(payload: BoosterResponseJoinPayload) {
    const { action, inviteCode, messageId } = payload;

    if (![BOOSTER_GROUP_ACTION.BOOSTER_ACCEPT_TO_JOIN, BOOSTER_GROUP_ACTION.BOOSTER_REJECT_TO_JOIN].includes(action)) {
      return;
    }
    const referral = await this.referralModel.findOne({ code: inviteCode });
    if (!referral || referral.status === 'completed') {
      throw new BadRequestException('Referral code not found');
    }
    const [user, boosterGroup] = await Promise.all([
      this.userService.findById(referral.userId),
      this.boosterGroupModel.findOne({ sourceId: referral.sponsorId })
    ]);
    if (!user) {
      throw new BadRequestException('User not found');
    }
    if (!boosterGroup) {
      throw new BadRequestException('Booster not found');
    }
    if (action === BOOSTER_GROUP_ACTION.BOOSTER_ACCEPT_TO_JOIN) {
      await this.boosterGroupModel.updateOne(
        { sourceId: boosterGroup.sourceId },
        { $addToSet: { boosterIds: user._id }, $pull: { pendingBoosterIds: user._id } }
      );
    }
    await this.referralModel.updateOne({ code: inviteCode }, { status: action === BOOSTER_GROUP_ACTION.BOOSTER_ACCEPT_TO_JOIN ? 'completed' : 'rejected' });
    await this.messageService.updateOne(
      { _id: messageId },
      {
        $set: { 'buttons.$[elem].status': 'completed' }
      },
      {
        arrayFilters: [
          { 'elem.status': 'pending' }
        ]
      }
    );
    // eslint-disable-next-line consistent-return
    return { success: true };
  }

  async joinEmailSuccess(referralCode: string) {
    const referral = await this.referralModel.findOne({ code: referralCode });
    if (!referral || referral.status === 'completed') {
      throw new BadRequestException('Referral code not found');
    }
    const [user, performer] = await Promise.all([
      this.userService.findById(referral.userId),
      this.performerService.findById(referral.sponsorId)
    ]);
    if (!user) {
      throw new BadRequestException('User not found');
    }
    if (!performer) {
      throw new BadRequestException('Performer not found');
    }
    await this.boosterGroupModel.updateOne(
      { sourceId: performer._id },
      { $addToSet: { boosterIds: user._id }, $pull: { pendingBoosterIds: user._id } }
    );

    const { as } = getPerformerLinkProps(performer);

    const responseUrl = `${process.env.USER_URL}${as}?status=join-booster-group-success`;
    return responseUrl;
  }

  public async userVisitedProfilePage(user: UserDto, performerUserName: string) {
    if (!user || user?.isPerformer) {
      return false;
    }
    const performer = await this.performerService.findOne({ username: performerUserName });
    if (!performer) {
      return false;
    }
    const boosterGroup = await this.boosterGroupModel.findOne({ sourceId: performer._id });
    if (!boosterGroup) {
      return false;
    }

    await this.boosterGroupModel.updateOne({ _id: boosterGroup._id }, { $addToSet: { userVisitedPageIds: user._id } });
    return true;
  }
}
