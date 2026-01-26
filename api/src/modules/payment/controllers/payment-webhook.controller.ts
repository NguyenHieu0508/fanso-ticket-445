import {
  Controller,
  Injectable,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe,
  Post,
  Body,
  Query,
  ForbiddenException,
  UseGuards,
  Headers,
  Req
} from '@nestjs/common';
import { Request } from 'express';
import { DataResponse } from 'src/kernel';
import { IpAddress } from 'src/modules/utils/decorators';
import { isValidCCBillIP } from 'src/modules/utils/services/utils.service';
import { Roles } from 'src/modules/auth';
import { RoleGuard } from 'src/modules/auth/guards';
import { WebhooksPaymentService, PaymentService } from '../services';

@Injectable()
@Controller('payment')
export class PaymentWebhookController {
  constructor(
    private readonly webhooksPaymentService: WebhooksPaymentService,
    private readonly paymentService: PaymentService

  ) { }

  @Post('/ccbill/callhook')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async ccbillCallhook(
    @Body() payload: Record<string, string>,
    @Query() req: Record<string, string>,
    @IpAddress() ipAddress: string
  ): Promise<DataResponse<any>> {
    // check whitelist IP of ccbill in production env
    if (process.env.NODE_ENV === 'production' && !isValidCCBillIP(ipAddress)) {
      throw new ForbiddenException('Invalid request IP!');
    }

    // TODO - update for ccbill whitelist here
    if (!['NewSaleSuccess', 'RenewalSuccess', 'UserReactivation'].includes(req.eventType)) {
      return DataResponse.ok(false);
    }

    let info;
    const data = {
      ...payload,
      ...req
    };
    switch (req.eventType) {
      case 'UserReactivation':
        info = await this.webhooksPaymentService.ccbillUserReactivation(data);
        break;
      case 'RenewalSuccess':
        info = await this.webhooksPaymentService.ccbillRenewalSuccessWebhook(data);
        break;
      default:
        info = await this.webhooksPaymentService.ccbillSinglePaymentSuccessWebhook(
          data
        );
        break;
    }
    return DataResponse.ok(info);
  }

  @Post('/stripe/callhook')
  @HttpCode(HttpStatus.OK)
  async stripePaymentCallhook(
    @Req() req: Request,
    @Headers('stripe-signature') signature: string
  ): Promise<DataResponse<any>> {
    // Get raw body - configured in main.ts to use bodyParser.raw for this route
    const rawBody = req.body as Buffer;

    // Verify webhook signature
    const event = this.webhooksPaymentService.verifyWebhookSignature(rawBody, signature);
    if (!event) {
      throw new ForbiddenException('Invalid webhook signature');
    }

    const payload = event as Record<string, any>;
    const { type } = payload;

    let info;
    if (type.includes('account')) {
      info = await this.webhooksPaymentService.stripeAccountWebhook(payload);
    }
    if (type.includes('customer.subscription')) {
      info = await this.webhooksPaymentService.stripeSubscriptionWebhook(payload);
    }
    if (type.includes('payment_intent')) {
      info = await this.webhooksPaymentService.stripePaymentWebhook(payload);
    }
    if (type.includes('payout')) {
      info = await this.webhooksPaymentService.stripePayoutWebhook(payload);
    }
    if (type.includes('identity')) {
      info = await this.webhooksPaymentService.stripeIdentityWebhook(payload);
    }
    // TODO need check more details
    if (type.includes('issuing_authorization')) {
      info = await this.webhooksPaymentService.stripeIdentityWebhook(payload);
    }
    if (type.includes('issuing_authorization')) {
      info = await this.webhooksPaymentService.stripeIdentityWebhook(payload);
    }
    if (type.includes('checkout.session')) {
      info = await this.webhooksPaymentService.checkoutSessionWebhook(payload);
    }
    if (type.includes('tax.settings')) {
      info = await this.webhooksPaymentService.handleTaxUpdateWebhook(payload);
    }

    // store log webhooks
    await this.webhooksPaymentService.stripeWebhookLog(payload);
    return DataResponse.ok(info);
  }

  @Post('/stripe/confirm-intent')
  @HttpCode(HttpStatus.OK)
  @Roles('user')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true }))
  async getPaymentIntentsSecretForStripe(
    @Body('transactionId') transactionId: string,
    @Body('clientId') clientId: string
  ) {
    const res = await this.paymentService.confirmStripePayment(transactionId, clientId);
    return DataResponse.ok(res);
  }
}
