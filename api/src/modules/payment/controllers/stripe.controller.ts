import {
  Controller,
  Injectable,
  HttpCode,
  HttpStatus,
  UseGuards,
  Post,
  Body,
  ValidationPipe,
  UsePipes,
  Get,
  Inject,
  forwardRef
} from '@nestjs/common';
import { RoleGuard } from 'src/modules/auth/guards';
import { DataResponse } from 'src/kernel';
import { CurrentUser, Roles } from 'src/modules/auth';
import { UserDto } from 'src/modules/user/dtos';
import { PerformerDto } from 'src/modules/performer/dtos';
import { Model } from 'mongoose';
import { PerformerService } from 'src/modules/performer/services';
import { StripeService, WebhooksPaymentService } from '../services';
import { AuthorizeCardPayload } from '../payloads/authorise-card.payload';
import { StripeConnectAccountModel } from '../models';
import { STRIPE_CONNECT_ACCOUNT_MODEL_PROVIDER } from '../providers';

@Injectable()
@Controller('stripe')
export class StripeController {
  constructor(
    private readonly stripeService: StripeService,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService,
    @Inject(STRIPE_CONNECT_ACCOUNT_MODEL_PROVIDER)
    private readonly stripeConnectAccountModel: Model<StripeConnectAccountModel>,
    private readonly webhooksPaymentService: WebhooksPaymentService

  ) {}

  @Post('/cards')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RoleGuard)
  @Roles('user')
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async authorizeCard(
    @CurrentUser() user: UserDto,
    @Body() payload: AuthorizeCardPayload
  ): Promise<DataResponse<any>> {
    const info = await this.stripeService.authorizeCard(user, payload);
    return DataResponse.ok(info);
  }

  @Post('accounts')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RoleGuard)
  @Roles('performer')
  async create(
    @CurrentUser() user: PerformerDto
  ): Promise<DataResponse<any>> {
    const info = await this.stripeService.createConnectAccount(user);
    return DataResponse.ok(info);
  }

  @Post('accounts/reconnect')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RoleGuard)
  @Roles('performer')
  async reconnect(
    @CurrentUser() user: PerformerDto
  ): Promise<DataResponse<any>> {
    const info = await this.stripeService.reConnectAccount(user);
    return DataResponse.ok(info);
  }

  @Get('accounts/me')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RoleGuard)
  @Roles('performer')
  async myAccount(
    @CurrentUser() user: PerformerDto
  ) {
    const resp = await this.stripeService.retrieveConnectAccount(user);
    return DataResponse.ok(resp);
  }

  @Get('accounts')
  @HttpCode(HttpStatus.OK)
  async getAllAccounts() {
    const resp = await this.stripeService.listAllConnectedAccounts();
    resp.forEach((re) => {
      if (re?.data?.length) {
        re.data.map(async (acc) => {
          const per = await this.performerService.findByEmail(acc.email);
          if (per) {
            let stripeConnectAccount = await this.stripeConnectAccountModel.findOne({ accountId: acc.id });
            if (!stripeConnectAccount) {
              // eslint-disable-next-line new-cap
              stripeConnectAccount = new this.stripeConnectAccountModel({
                source: 'performer',
                sourceId: per._id
              });
            }
            stripeConnectAccount.accountId = acc.id;
            await stripeConnectAccount.save();
            // console.log('perfor :', per._id);
            await this.webhooksPaymentService.updateAccountWebhook(acc, per);
          }
        });
      }
    });
    return DataResponse.ok(resp);
  }

  @Get('accounts/me/login-link')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RoleGuard)
  @Roles('performer')
  async loginLink(
    @CurrentUser() user: UserDto
  ) {
    const resp = await this.stripeService.getExpressLoginLink(user);
    return DataResponse.ok(resp);
  }

  @Get('accounts/session')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RoleGuard)
  @Roles('performer')
  async accountSession(
    @CurrentUser() user: UserDto
  ) {
    const resp = await this.stripeService.getAccountSession(user);
    return DataResponse.ok(resp);
  }

  @Get('verification-session')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RoleGuard)
  @Roles('performer')
  async getVerificationSession(
    @CurrentUser() user: UserDto
  ) {
    const resp = await this.stripeService.getVerificationSession(user);
    return DataResponse.ok(resp);
  }
}
