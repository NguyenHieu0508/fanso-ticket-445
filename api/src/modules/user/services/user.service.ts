/* eslint-disable no-param-reassign */
import {
  Injectable, Inject, forwardRef, ForbiddenException,
  BadRequestException
} from '@nestjs/common';
import { Model, Types } from 'mongoose';
import { FileDto } from 'src/modules/file';
import {
  EntityNotFoundException, StringHelper, QueueEventService
} from 'src/kernel';
import { EVENT, STATUS } from 'src/kernel/constants';
import { AuthService } from 'src/modules/auth/services';
import { PerformerService } from 'src/modules/performer/services';
import { PerformerDto } from 'src/modules/performer/dtos';
import { omit, uniq } from 'lodash';
import { REF_TYPE } from 'src/modules/file/constants';
import { FileService } from 'src/modules/file/services';
import { ReferralModel } from 'src/modules/performer/models';
import { REFERRAL_PROVIDER } from 'src/modules/performer/providers';
import { InjectModel } from '@nestjs/mongoose';
import { BoosterGroup } from 'src/modules/booster-group/schemas';
import { SubscriptionService } from 'src/modules/subscription/services/subscription.service';
import moment = require('moment');
import { deepTrim } from 'src/kernel/helpers/string.helper';
import { UserModel, UserInfoModel } from '../models';
import { USER_MODEL_PROVIDER, USER_INFO_MODEL_PROVIDER } from '../providers';
import {
  UserUpdatePayload, UserCreatePayload, AdminUpdatePayload, UserRegisterPayload
} from '../payloads';
import { UserDto } from '../dtos';
import {
  DELETE_USER_CHANNEL, ROLE_USER, STATUS_ACTIVE
} from '../constants';
import { EmailHasBeenTakenException } from '../exceptions';
import { UsernameExistedException } from '../exceptions/username-existed.exception';

@Injectable()
export class UserService {
  constructor(
    @Inject(forwardRef(() => AuthService))
    private readonly authService: AuthService,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(USER_MODEL_PROVIDER)
    private readonly userModel: Model<UserModel>,
    private readonly queueEventService: QueueEventService,
    @Inject(forwardRef(() => FileService))
    private readonly fileService: FileService,
    @Inject(USER_INFO_MODEL_PROVIDER)
    private readonly userInfoModel: Model<UserInfoModel>,
    @Inject(REFERRAL_PROVIDER)
    private readonly referralModel: Model<ReferralModel>,
    @InjectModel(BoosterGroup.name) private boosterGroupModel: Model<BoosterGroup>,
    private readonly subscriptionService: SubscriptionService
  ) { }

  public async find(params: any): Promise<UserModel[]> {
    return this.userModel.find(params);
  }

  public async findOne(params: any): Promise<UserModel> {
    return this.userModel.findOne(params);
  }

  public async updateOne(query: any, params: any, options = {}): Promise<any> {
    return this.userModel.updateOne(query, params, options);
  }

  public async updateMany(query: any, params: any, options: any): Promise<any> {
    return this.userModel.updateMany(query, params, options);
  }

  public async findByEmail(email: string): Promise<UserModel | null> {
    if (!email) {
      return null;
    }
    return this.userModel.findOne({ email: email.toLowerCase() });
  }

  public async findById(id: string | Types.ObjectId): Promise<UserModel> {
    return this.userModel.findById(id);
  }

  public async insertMany(payload): Promise<any> {
    return this.userModel.insertMany(payload);
  }

  public async getMe(id: string, jwToken: string): Promise<any> {
    const user = await this.userModel.findById(id);
    if (user) {
      const boosterGroups = await this.boosterGroupModel.find({ boosterIds: user._id });
      const dto = new UserDto(user).toResponse(true);
      dto.boosterGroups = boosterGroups;
      return dto;
    }
    const performer = await this.performerService.getDetails(id, jwToken);
    if (!performer && !user) {
      throw new EntityNotFoundException();
    }
    return new PerformerDto(performer).toResponse(true);
  }

  public async findByUsername(username: string): Promise<UserDto> {
    const newUsername = username.trim().toLowerCase();
    const user = await this.userModel.findOne({ username: newUsername });
    return user ? new UserDto(user) : null;
  }

  public async findByIds(ids: any[]): Promise<UserDto[]> {
    const users = await this.userModel
      .find({ _id: { $in: ids } })
      .lean()
      .exec();
    return users.map((u) => new UserDto(u));
  }

  public async checkExistedEmailorUsername(payload) {
    const data = payload?.username ? await this.userModel.countDocuments({ username: payload.username.trim().toLowerCase() })
      : await this.userModel.countDocuments({ email: payload.email.toLowerCase() });
    return data;
  }

  async checkExistedEmails(emails: string[]): Promise<boolean> {
    const count = await this.userModel.countDocuments({ email: { $in: emails } });
    return count > 0;
  }

  public async register(data: UserRegisterPayload): Promise<UserModel> {
    const deepTrimData = deepTrim(data);
    if (!deepTrimData || !deepTrimData.email) {
      throw new EntityNotFoundException();
    }
    if (!deepTrimData.name) {
      deepTrimData.name = [deepTrimData.firstName || '', deepTrimData.lastName || ''].join(' ');
    }

    if (deepTrimData.inviteCode) {
      const referral = await this.referralModel.findOne({ code: deepTrimData.inviteCode });
      if (!referral || referral.status === 'completed') {
        throw new BadRequestException('Invalid or already used referral code');
      }
      await this.updateOne({ _id: referral.userId }, {
        $set: {
          ...deepTrimData, verifiedEmail: true, isVirtual: false, sponsorId: referral.sponsorId
        }
      });
      await this.referralModel.updateOne({ _id: referral._id }, { $set: { status: 'completed' } });
      await this.boosterGroupModel.updateOne(
        { sourceId: referral.sponsorId },
        { $addToSet: { boosterIds: referral.userId }, $pull: { virtualBoosterIds: referral.userId } }
      );
      const user = await this.findOne({ _id: referral.userId });
      if (!user) {
        throw new BadRequestException('Invalid user');
      }
      return user;
    }
    // check exited email in user & performer
    deepTrimData.email = deepTrimData.email.toLowerCase();
    const [countUserEmail, countPerformerEmail] = await Promise.all([
      this.userModel.countDocuments({
        email: deepTrimData.email
      }),
      this.performerService.checkExistedEmailorUsername({ email: deepTrimData.email })
    ]);
    if (countUserEmail || countPerformerEmail) {
      throw new EmailHasBeenTakenException();
    }
    // check exited username in user & performer
    deepTrimData.username = (deepTrimData?.username || `user${StringHelper.randomString(12, '0123456789')}`).trim().toLowerCase();
    const [countUserUsername, countPerformerUsername] = await Promise.all([
      deepTrimData.username && this.findByUsername(deepTrimData.username),
      deepTrimData.username && this.performerService.checkExistedEmailorUsername({ username: deepTrimData.username })
    ]);
    if (countUserUsername || countPerformerUsername) {
      throw new UsernameExistedException();
    }

    const user = { ...deepTrimData } as any;
    user.balance = 0;
    user.createdAt = new Date();
    user.updatedAt = new Date();
    user.status = STATUS_ACTIVE;
    user.roles = [ROLE_USER];
    return this.userModel.create(user);
  }

  public async submitForm(data: any): Promise<any> {
    if (!data || !data.email || !data.name) {
      throw new EntityNotFoundException();
    }
    data.email = data.email.toLowerCase();
    const [countUserEmail] = await Promise.all([
      this.userInfoModel.countDocuments({
        email: data.email
      })
    ]);
    if (countUserEmail) {
      throw new EmailHasBeenTakenException();
    }
    const info = { ...data } as any;
    info.createdAt = new Date();
    info.updatedAt = new Date();

    return this.userInfoModel.create(info);
  }

  // admin create
  public async create(data: UserCreatePayload, currentUser?: UserDto): Promise<UserModel> {
    // Sub-admin cannot create admin or sub-admin
    if (currentUser.roles.includes('sub-admin') && data.roles.some((r: string) => r === 'admin' || r === 'sub-admin')) {
      throw new ForbiddenException('You do not have permission to create admin or sub-admin');
    }
    if (!data || !data.email) {
      throw new EntityNotFoundException();
    }
    // check exited email in user & performer
    data.email = data.email.toLowerCase();
    const [countUserEmail, countPerformerEmail] = await Promise.all([
      this.userModel.countDocuments({
        email: data.email
      }),
      this.performerService.checkExistedEmailorUsername({ email: data.email })
    ]);
    if (countUserEmail || countPerformerEmail) {
      throw new EmailHasBeenTakenException();
    }
    // check exited username in user & performer
    data.username = (data?.username || `user${StringHelper.randomString(12, '0123456789')}`).trim().toLowerCase();
    const [countUserUsername, countPerformerUsername] = await Promise.all([
      data.username && this.findByUsername(data.username),
      data.username && this.performerService.checkExistedEmailorUsername({ username: data.username })
    ]);
    if (countUserUsername || countPerformerUsername) {
      throw new UsernameExistedException();
    }
    const user = { ...data } as any;
    user.createdAt = new Date();
    user.updatedAt = new Date();
    user.status = STATUS_ACTIVE;

    if (!user.name) {
      user.name = user.firstName && user.lastName ? [user.firstName || '', user.lastName || ''].join(' ') : 'Unknown';
    }
    return this.userModel.create(user);
  }

  public async socialCreate(payload): Promise<UserModel> {
    const data = omit({
      ...payload,
      updatedAt: new Date(),
      createdAt: new Date()
    }, ['balance', 'roles']) as any;

    // check exited username in user & performer
    const [countUserUsername, countPerformerUsername] = await Promise.all([
      this.findByUsername(data.username),
      this.performerService.checkExistedEmailorUsername({ username: data.username })
    ]);
    if (countUserUsername || countPerformerUsername) {
      data.username = `user${new Date().getTime()}`;
    }
    data.roles = [ROLE_USER];
    data.balance = 0;
    return this.userModel.create(data);
  }

  // self update
  public async update(id: string | Types.ObjectId, payload: UserUpdatePayload, user: UserDto): Promise<any> {
    const data = deepTrim(omit({
      ...payload,
      updatedAt: new Date()
    }, ['balance', 'roles'])) as any;
    if (`${user._id}` !== `${id}`) {
      throw new ForbiddenException();
    }
    if (!data.name) {
      // eslint-disable-next-line no-param-reassign
      data.name = (data.firstName && data.lastName && [data.firstName || '', data.lastName || ''].join(' ')) || data.username || 'Unknown';
    }

    if (data.username) {
      data.username = (data.username || '').trim().toLowerCase();
      if (data.username !== user.username) {
        const [countUserUsername, countPerformerUsername] = await Promise.all([
          this.userModel.countDocuments({
            username: data.username,
            _id: { $ne: user._id }
          }),
          this.performerService.checkExistedEmailorUsername({ username: data.username })
        ]);
        if (countUserUsername || countPerformerUsername) {
          throw new UsernameExistedException();
        }
      }
    }
    if (data.email) {
      data.email = (data.email || '').toLowerCase();
      if (data.email !== user.email) {
        const [countUserEmail, countPerformerEmail] = await Promise.all([
          this.userModel.countDocuments({
            email: data.email,
            _id: { $ne: user._id }
          }),
          this.performerService.checkExistedEmailorUsername({ email: data.email })
        ]);
        if (countUserEmail || countPerformerEmail) {
          throw new EmailHasBeenTakenException();
        }
        data.verifiedEmail = false;
      }
    }
    await this.userModel.updateOne({ _id: id }, data);
    if (data.email && data.email !== user.email) {
      data.email = data.email.toLowerCase();
      if (data.email !== user.email) {
        await this.authService.sendVerificationEmail({ _id: user._id, email: data.email });
        await this.authService.updateKey({
          source: 'user',
          sourceId: user._id,
          key: data.email
        });
      }
    }
    return user;
  }

  public async adminUpdate(id: string | Types.ObjectId, payload: AdminUpdatePayload, currentUser: UserDto): Promise<any> {
    const user = await this.userModel.findById(id);
    if (!user) {
      throw new EntityNotFoundException();
    }
    if (currentUser.roles.includes('sub-admin') && user.roles.some((r: string) => r === 'admin' || r === 'sub-admin')) {
      throw new ForbiddenException('You do not have permission to update admin or sub-admin');
    }

    const data = { ...payload };
    if (!data.name) {
      // eslint-disable-next-line no-param-reassign
      data.name = (data.firstName && data.lastName && [data.firstName || '', data.lastName || ''].join(' ')) || data.username || 'Unknown';
    }
    if (data.username) {
      data.username = (data.username || '').trim().toLowerCase();
      if (data.username !== user.username) {
        const [countUserUsername, countPerformerUsername] = await Promise.all([
          this.userModel.countDocuments({
            username: data.username,
            _id: { $ne: user._id }
          }),
          this.performerService.checkExistedEmailorUsername({ username: data.username })
        ]);
        if (countUserUsername || countPerformerUsername) {
          throw new UsernameExistedException();
        }
      }
    }
    if (data.email) {
      data.email = (data.email || '').toLowerCase();
      if (data.email !== user.email) {
        const [countUserEmail, countPerformerEmail] = await Promise.all([
          this.userModel.countDocuments({
            email: data.email,
            _id: { $ne: user._id }
          }),
          this.performerService.checkExistedEmailorUsername({ email: data.email })
        ]);
        if (countUserEmail || countPerformerEmail) {
          throw new EmailHasBeenTakenException();
        }
        data.verifiedEmail = false;
      }
    }
    await this.userModel.updateOne({ _id: id }, data);
    const newUser = await this.userModel.findById(id);
    if (data.email && data.email !== user.email) {
      data.email = data.email.toLowerCase();
      if (data.email !== user.email) {
        await this.authService.sendVerificationEmail({ _id: user._id, email: data.email });
        await this.authService.updateKey({
          source: 'user',
          sourceId: user._id,
          key: data.email
        });
      }
    }
    return newUser;
  }

  public async updateAvatar(user: UserDto, file: FileDto) {
    await this.userModel.updateOne(
      { _id: user._id },
      {
        avatarId: file._id,
        avatarPath: file.path
      }
    );
    await this.fileService.addRef(file._id, {
      itemId: user._id,
      itemType: REF_TYPE.USER
    });
    if (user.avatarId && `${user.avatarId}` !== `${file._id}`) {
      await this.fileService.remove(user.avatarId);
    }
    return file;
  }

  public async updateVerificationStatus(userId: string | Types.ObjectId): Promise<any> {
    return this.userModel.updateOne(
      {
        _id: userId
      },
      { status: STATUS.ACTIVE, verifiedEmail: true, updatedAt: new Date() }
    );
  }

  public async updateStats(
    id: string | Types.ObjectId,
    payload: Record<string, number>
  ) {
    await this.userModel.updateOne({ _id: id }, { $inc: payload });
  }

  public async updateCCbillPaymentInfo(userId: | Types.ObjectId, subscriptionId: string) {
    await this.userModel.updateOne({ _id: userId }, { ccbillCardToken: subscriptionId, authorisedCard: true });
  }

  public async updateBalance(userId: string | Types.ObjectId, num: number) {
    await this.userModel.updateOne({ _id: userId }, { $inc: { balance: num } });
  }

  public async delete(id: string, currentUser: UserDto) {
    if (!StringHelper.isObjectId(id)) throw new ForbiddenException();
    const user = await this.userModel.findById(id);
    if (!user) throw new EntityNotFoundException();
    if (currentUser.roles.includes('sub-admin') && user.roles.some((r: string) => r === 'admin' || r === 'sub-admin')) {
      throw new ForbiddenException('You do not have permission to delete admin or sub-admin');
    }
    await this.userModel.deleteOne({ _id: id });
    await this.queueEventService.publish(DELETE_USER_CHANNEL, {
      channel: DELETE_USER_CHANNEL,
      eventName: EVENT.DELETED,
      data: new UserDto(user)
    });
    return { deleted: true };
  }

  public async getInfoByReferralCode(referralCode: string) {
    const referral = await this.referralModel.findOne({ code: referralCode });
    if (!referral || referral.status === 'completed') {
      throw new Error('Referral code not found');
    }
    const user = await this.findById(referral.userId);
    if (!user) {
      throw new Error('User not found');
    }

    referral.status = 'opened';
    referral.save();
    return new UserDto(user);
  }

  public async populateData(users: UserDto[], performerId: string | Types.ObjectId) {
    const userIds = uniq(
      users.map((f) => f._id.toString())
    );
    const [subscriptions, boosterGroup] = await Promise.all([
      this.subscriptionService.findSubscriptionList({
        userId: { $in: userIds },
        performerId
      }),
      this.boosterGroupModel.findOne({ sourceId: performerId })
    ]);
    const userVisitedPageIds = (boosterGroup?.userVisitedPageIds || []).map((b) => b.toString());
    return users.map((u) => {
      const user = new UserDto(u);
      const subscription = subscriptions.find((s) => `${s.userId}` === `${u._id}`);
      if (subscription) {
        user.subscriptionStatus = subscription.status;
        if (subscription.status === 'active' && !moment().isBefore(subscription.expiredAt)) {
          user.subscriptionStatus === 'expired';
        }
      }
      const userVisitedPage = userVisitedPageIds.find((v) => v === `${u._id}`);
      if (userVisitedPage) {
        user.isVisitedProfile = !!userVisitedPage;
      }
      return user;
    });
  }
}
