import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { Model, Types } from 'mongoose';
import { QueueEventService } from 'src/kernel';
import { EVENT } from 'src/kernel/constants';
import { QueueEvent } from 'src/kernel/infras/queue/constants';
import { PAYMENT_TYPE, TRANSACTION_SUCCESS_CHANNEL } from 'src/modules/payment/constants';
import { PaymentDto } from 'src/modules/payment/dtos';
import { PerformerService } from 'src/modules/performer/services';
import { SettingService } from 'src/modules/settings';
import { SocketUserService } from 'src/modules/socket/services/socket-user.service';
import { PURCHASE_ITEM_STATUS } from 'src/modules/token-transaction/constants';
import { UserService } from 'src/modules/user/services';
import { TeamService } from 'src/modules/team/services';
import { SETTING_KEYS } from '../../settings/constants';
import { EarningDto } from '../dtos/earning.dto';
import { EarningModel } from '../models/earning.model';
import { EARNING_MODEL_PROVIDER } from '../providers/earning.provider';

const EARNING_MONEY_TOPIC = 'EARNING_MONEY_TOPIC';

@Injectable()
export class TransactionEarningListener {
  constructor(
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @Inject(EARNING_MODEL_PROVIDER)
    private readonly PerformerEarningModel: Model<EarningModel>,
    private readonly queueEventService: QueueEventService,
    private readonly socketUserService: SocketUserService,
    private readonly teamService: TeamService
  ) {
    // this.queueEventService.subscribe(
    //   TOKEN_TRANSACTION_SUCCESS_CHANNEL,
    //   EARNING_TOKEN_TOPIC,
    //   this.handleListenEarningToken.bind(this)
    // );
    this.queueEventService.subscribe(
      TRANSACTION_SUCCESS_CHANNEL,
      EARNING_MONEY_TOPIC,
      this.handleListenEarningMoney.bind(this)
    );
  }

  public async handleListenEarningToken(
    { data: event }: QueueEvent<Record<string, any>>
  ): Promise<EarningDto> {
    if (event.eventName !== EVENT.CREATED) {
      return;
    }
    const transaction = event.data;
    if (!transaction || transaction.status !== PURCHASE_ITEM_STATUS.SUCCESS || !transaction.totalPrice) {
      return;
    }
    const [
      settingCommission, performer
    ] = await Promise.all([
      SettingService.getValueByKey(SETTING_KEYS.PERFORMER_COMMISSION),
      this.performerService.findById(transaction?.performerId)
    ]);

    const commission = performer.commissionPercentage || settingCommission;

    const netPrice = transaction.totalPrice - transaction.totalPrice * commission;

    const newEarning = new this.PerformerEarningModel();
    newEarning.set('siteCommission', commission);
    newEarning.set('grossPrice', transaction.totalPrice);
    newEarning.set('netPrice', netPrice);
    newEarning.set('performerId', transaction.performerId);
    newEarning.set('userId', transaction.sourceId);
    newEarning.set('transactionId', transaction._id);
    newEarning.set('sourceType', transaction.target);
    newEarning.set('type', transaction.type);
    newEarning.set('createdAt', transaction.createdAt);
    newEarning.set('isPaid', false);
    newEarning.set('paymentGateway', 'system');
    newEarning.set('isToken', true);
    newEarning.set('createdAt', new Date());
    newEarning.set('updatedAt', new Date());
    await newEarning.save();
    // update balance
    await this.updateBalance(newEarning.grossPrice, netPrice, newEarning);
    await this.notifyPerformerBalance(newEarning.performerId, netPrice);
  }

  public async handleListenEarningMoney(
    { data: event }: QueueEvent<Record<string, any>>
  ): Promise<EarningDto> {
    if (event.eventName !== EVENT.CREATED) {
      return;
    }
    const transaction = event.data as PaymentDto;
    if (!transaction || transaction.status !== PURCHASE_ITEM_STATUS.SUCCESS || !transaction.totalPrice) {
      return;
    }
    if (!Object.values(PAYMENT_TYPE).includes(transaction.type)) {
      return;
    }
    const existEarning = await this.PerformerEarningModel.findOne({ transactionId: transaction._id });
    if (existEarning) {
      return;
    }
    const [
      settingCommission, performer, team
    ] = await Promise.all([
      SettingService.getValueByKey(SETTING_KEYS.PERFORMER_COMMISSION),
      transaction?.performerId ? this.performerService.findById(transaction.performerId) : null,
      transaction?.teamId ? this.teamService.findById(transaction.teamId) : null
    ]);
    const commission = transaction.target === 'team' ? (team?.commission || 0.2) : (performer.commissionPercentage || settingCommission);
    const netPrice = transaction.totalPrice - transaction.totalPrice * commission;
    const newEarning = new this.PerformerEarningModel();

    transaction.teamId && newEarning.set('teamId', transaction.teamId);
    newEarning.set('siteCommission', commission);
    newEarning.set('grossPrice', transaction.totalPrice);
    newEarning.set('netPrice', netPrice);
    transaction.performerId && newEarning.set('performerId', transaction.performerId);
    newEarning.set('userId', transaction.sourceId);
    newEarning.set('transactionId', transaction._id);
    newEarning.set('sourceType', transaction.target);
    newEarning.set('type', transaction.type);
    newEarning.set('createdAt', transaction.createdAt);
    newEarning.set('updatedAt', transaction.updatedAt);
    newEarning.set('paymentGateway', transaction.paymentGateway);
    newEarning.set('isPaid', false);
    newEarning.set('isToken', false);
    newEarning.set('createdAt', new Date());
    newEarning.set('updatedAt', new Date());
    await newEarning.save();
    // update balance
    // await this.updateBalance(newEarning.grossPrice, netPrice, newEarning);
    // await this.notifyPerformerBalance(newEarning.performerId, netPrice);
  }

  private async updateBalance(userTokens: number, performerTokens: number, earning: EarningModel) {
    await Promise.all([
      this.performerService.updatePerformerBalance(earning.performerId, performerTokens),
      earning.isToken && this.userService.updateBalance(
        earning.userId,
        -userTokens
      )
    ]);
  }

  private async notifyPerformerBalance(performerId: Types.ObjectId, token: number) {
    await this.socketUserService.emitToUsers(performerId, 'update_balance', {
      token
    });
  }
}
