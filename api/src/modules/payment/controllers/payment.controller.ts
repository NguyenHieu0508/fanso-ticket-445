import {
  Controller,
  Injectable,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe,
  UseGuards,
  Post,
  Body
} from '@nestjs/common';
import { RoleGuard } from 'src/modules/auth/guards';
import { DataResponse } from 'src/kernel';
import { CurrentUser, Roles } from 'src/modules/auth';
import { UserDto } from 'src/modules/user/dtos';
import { OrderService } from 'src/modules/order/services';
import { SubscribePerformerPayload, SubscribeTeamPayload } from '../payloads';
import { PaymentService } from '../services/payment.service';
import { StripeService } from '../services/stripe.service';

@Injectable()
@Controller('payment')
export class PaymentController {
  constructor(
    private readonly paymentService: PaymentService,
    private readonly orderService: OrderService,
    private readonly stripeService: StripeService

  ) {}

  @Post('/subscribe/performers')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RoleGuard)
  @Roles('user')
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async createPerformerSubscribe(
    @CurrentUser() user: UserDto,
    @Body() payload: SubscribePerformerPayload
  ): Promise<DataResponse<any>> {
    const order = await this.orderService.createForPerformerSubscription(payload, user);
    const info = await this.paymentService.subscribePerformer(payload, user, order);
    return DataResponse.ok(info);
  }

  @Post('/subscribe/team')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RoleGuard)
  @Roles('user', 'performer')
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async createTeamSubscribe(
    @CurrentUser() user: UserDto,
    @Body() payload: SubscribeTeamPayload
  ): Promise<DataResponse<any>> {
    const info = await this.paymentService.subscribeTeam(payload, user);
    return DataResponse.ok(info);
  }

  // @Post('/wallet/top-up')
  // @HttpCode(HttpStatus.OK)
  // @UseGuards(RoleGuard)
  // @Roles('user')
  // @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  // async purchaseTokens(
  //   @CurrentUser() user: UserDto,
  //   @Body() payload: PurchaseTokenPayload
  // ): Promise<DataResponse<any>> {
  //   const info = await this.paymentService.buyTokens(payload, user);
  //   return DataResponse.ok(info);
  // }
}
