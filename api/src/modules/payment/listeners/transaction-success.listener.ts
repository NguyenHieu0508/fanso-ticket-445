import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { QueueEventService } from 'src/kernel';
import { EVENT } from 'src/kernel/constants';
import { QueueEvent } from 'src/kernel/infras/queue/constants';
import { MailerService } from 'src/modules/mailer/services';
import { PAYMENT_TYPE, TRANSACTION_SUCCESS_CHANNEL } from 'src/modules/payment/constants';
import { PerformerService } from 'src/modules/performer/services';
import { SettingService } from 'src/modules/settings';
import { UserService } from 'src/modules/user/services';
import { TeamService } from 'src/modules/team/services';
import { PAYMENT_STATUS } from '../constants';

const MAILER_TRANSACTION = 'MAILER_TRANSACTION';

@Injectable()
export class TransactionMailerListener {
  constructor(
    private readonly queueEventService: QueueEventService,
    private readonly mailService: MailerService,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(forwardRef(() => UserService))
    private readonly userService: UserService,
    @Inject(forwardRef(() => TeamService))
    private readonly teamService: TeamService
  ) {
    this.queueEventService.subscribe(
      TRANSACTION_SUCCESS_CHANNEL,
      MAILER_TRANSACTION,
      this.handleMailerTransaction.bind(this)
    );
  }

  public async handleMailerTransaction({ data: event }: QueueEvent<Record<string, any>>) {
    if (![EVENT.CREATED, EVENT.DELETED].includes(event.eventName)) {
      return;
    }
    const transaction = event.data;
    // TOTO handle more event transaction
    if (transaction.status !== PAYMENT_STATUS.SUCCESS) {
      return;
    }
    const adminEmail = SettingService.getByKey('adminEmail').value || process.env.ADMIN_EMAIL;
    const performer = await this.performerService.findById(transaction.performerId);
    const user = await this.userService.findById(transaction.sourceId);
    const team = [PAYMENT_TYPE.MONTHLY_SUBSCRIPTION_TEAM, PAYMENT_TYPE.YEARLY_SUBSCRIPTION_TEAM].includes(transaction.type) ? await this.teamService.findById(transaction.targetId) : null;

    if (!user || !performer) {
      return;
    }
    // mail to performer
    if (performer && performer.email) {
      if ([PAYMENT_TYPE.FREE_SUBSCRIPTION, PAYMENT_TYPE.MONTHLY_SUBSCRIPTION, PAYMENT_TYPE.MONTHLY_SUPER_SUBSCRIPTION, PAYMENT_TYPE.YEARLY_SUBSCRIPTION].includes(transaction.type)) {
        await this.mailService.send({
          subject: 'New subscription',
          to: performer.email,
          data: {
            performerName: performer?.name || performer?.username || `${performer?.firstName} ${performer?.lastName}`,
            userName: user?.name || user?.username || `${user?.firstName} ${user?.lastName}`,
            transactionId: transaction._id.toString().slice(16, 24).toUpperCase(),
            products: transaction.products
          },
          template: 'performer-new-subscription'
        });
      } else {
        await this.mailService.send({
          subject: 'New payment success',
          to: performer.email,
          data: {
            performerName: performer?.name || performer?.username || `${performer?.firstName} ${performer?.lastName}`,
            userName: user?.name || user?.username || `${user?.firstName} ${user?.lastName}`,
            transactionId: transaction._id.toString().slice(16, 24).toUpperCase(),
            products: transaction.products
          },
          template: 'performer-payment-success'
        });
      }
    }
    // mail to admin
    if (adminEmail) {
      if ([PAYMENT_TYPE.MONTHLY_SUBSCRIPTION,
        PAYMENT_TYPE.MONTHLY_SUPER_SUBSCRIPTION,
        PAYMENT_TYPE.YEARLY_SUBSCRIPTION,
        PAYMENT_TYPE.MONTHLY_SUBSCRIPTION_TEAM,
        PAYMENT_TYPE.YEARLY_SUBSCRIPTION_TEAM].includes(transaction.type)) {
        let subscriptionType: 'month' | 'year' = 'month';
        switch (transaction.type) {
          case PAYMENT_TYPE.MONTHLY_SUBSCRIPTION:
          case PAYMENT_TYPE.MONTHLY_SUBSCRIPTION_TEAM:
          case PAYMENT_TYPE.MONTHLY_SUPER_SUBSCRIPTION:
            subscriptionType = 'month';
            break;
          case PAYMENT_TYPE.YEARLY_SUBSCRIPTION:
          case PAYMENT_TYPE.YEARLY_SUBSCRIPTION_TEAM:
            subscriptionType = 'year';
            break;
          default: subscriptionType = 'month';
        }

        // Team name or performer name
        const targetName = team ? team.name : performer?.name || (performer?.firstName && performer?.lastName && `${performer.firstName} ${performer.lastName}`) || performer?.username || null;

        await this.mailService.send({
          subject: 'New subscription success',
          to: adminEmail,
          data: {
            subscriptionType,
            userName: user?.name || (user?.firstName && user?.lastName && `${user.firstName} ${user.lastName}`) || user.username,
            targetName,
            totalPrice: transaction.totalPrice || 0,
            transactionId: transaction._id.toString().slice(16, 24).toUpperCase()
          },
          template: 'admin-subscription-success'
        });
      }
    }
    // mail to user
    if (user.email) {
      if ([PAYMENT_TYPE.MONTHLY_SUBSCRIPTION_TEAM, PAYMENT_TYPE.YEARLY_SUBSCRIPTION_TEAM].includes(transaction.type)) {
        team?._id && await this.mailService.send({
          subject: 'Team Subscription',
          to: user.email,
          data: {
            teamName: team?.name,
            userName: user?.name || user?.username || `${user?.firstName} ${user?.lastName}`
          },
          template: 'user-team-subscription'
        });
      } else {
        await this.mailService.send({
          subject: 'New payment success',
          to: user.email,
          data: {
            userName: user?.name || user?.username || `${user?.firstName} ${user?.lastName}`,
            transactionId: transaction._id.toString().slice(16, 24).toUpperCase(),
            products: transaction.products
          },
          template: 'user-payment-success'
        });
      }
    }
  }
}
