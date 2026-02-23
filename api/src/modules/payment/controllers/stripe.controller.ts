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
  forwardRef,
  Query,
  Param
} from '@nestjs/common';
import { AuthGuard, RoleGuard } from 'src/modules/auth/guards';
import { DataResponse } from 'src/kernel';
import { CurrentUser, Roles } from 'src/modules/auth';
import { UserDto } from 'src/modules/user/dtos';
import { PerformerDto } from 'src/modules/performer/dtos';
import { PerformerService } from 'src/modules/performer/services';
import { StripeService } from '../services';
import { AuthorizeCardPayload, ConnectAccountPayload, StripeCheckoutSessionPayload } from '../payloads';

@Injectable()
@Controller('stripe')
export class StripeController {
  constructor(
    private readonly stripeService: StripeService,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService
  ) { }

  @Post('/cards')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RoleGuard)
  @Roles('user', 'performer')
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async authorizeCard(
    @CurrentUser() user: UserDto,
    @Body() payload: AuthorizeCardPayload
  ): Promise<DataResponse<any>> {
    const info = await this.stripeService.authoriseCard(user, payload);
    return DataResponse.ok(info);
  }

  @Post('accounts/:business_type')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RoleGuard)
  @Roles('performer')
  async create(
    @CurrentUser() user: PerformerDto,
    @Body() payload: ConnectAccountPayload,
    @Param('business_type') businessType: string
  ): Promise<DataResponse<any>> {
    let info;
    if (businessType === 'non_profit') {
      info = await this.stripeService.createNonprofitConnectAccount(user, payload);
    } else if (businessType === 'company') {
      info = await this.stripeService.createBusinessConnectAccount(user, payload);
    } else {
      info = await this.stripeService.createIndividualConnectAccount(user, payload);
    }
    return DataResponse.ok(info);
  }

  @Post('accounts/reconnect/:business_type')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RoleGuard)
  @Roles('performer')
  async reconnect(
    @CurrentUser() user: PerformerDto,
    @Body() payload: ConnectAccountPayload,
    @Param('business_type') businessType: string
  ): Promise<DataResponse<any>> {
    const info = await this.stripeService.reConnectAccount(user, payload, businessType);
    return DataResponse.ok(info);
  }

  @Get('accounts/me')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RoleGuard)
  @Roles('performer')
  async myAccount(
    @CurrentUser() user: PerformerDto,
    @Query() req: ConnectAccountPayload
  ) {
    const resp = await this.stripeService.retrieveConnectAccount(user, req);
    return DataResponse.ok(resp);
  }

  @Get('accounts/all')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RoleGuard)
  @Roles('admin', 'sub-admin')
  async getAllAccount() {
    const resp = await this.stripeService.retrieveAllConnectAccount();
    return DataResponse.ok(resp);
  }

  @Get('accounts/me/login-link')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RoleGuard)
  @Roles('performer')
  async loginLink(
    @CurrentUser() user: UserDto,
    @Query() req: ConnectAccountPayload
  ) {
    const resp = await this.stripeService.getExpressLoginLink(user, req);
    return DataResponse.ok(resp);
  }

  @Post('/session')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard)
  async createStripeSession(
    @Body('type') type: string,
    @CurrentUser() user: UserDto
  ): Promise<DataResponse<any>> {
    const data = await this.stripeService.createStripeSession(user, type);
    return DataResponse.ok(data);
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

  @Post('/checkout-session/create')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard)
  async createCheckoutSessionSinglePayment(
    @Body() payload: StripeCheckoutSessionPayload,
    @CurrentUser() user: UserDto
  ): Promise<DataResponse<any>> {
    const data = await this.stripeService.createCheckoutSession(payload, user);
    return DataResponse.ok(data);
  }

  @Post('/team/checkout-session/create')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard)
  async createTeamCheckoutSessionSinglePayment(
    @Body() payload: StripeCheckoutSessionPayload,
    @CurrentUser() user: UserDto
  ): Promise<DataResponse<any>> {
    const data = await this.stripeService.createTeamCheckoutSession(payload, user);
    return DataResponse.ok(data);
  }
}
