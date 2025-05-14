import { Injectable, HttpException } from '@nestjs/common';
import { DBLoggerService } from 'src/modules/logger';
import { SETTING_KEYS } from 'src/modules/settings/constants';
import { SettingService } from 'src/modules/settings/services';

@Injectable()
export class TwilioService {
  constructor(
    private readonly logger: DBLoggerService
  ) { }

  private getSettingsTwilio() {
    const enabled = SettingService.getValueByKey(SETTING_KEYS.TWILIO_SMS_ENABLED);
    const accountSid = SettingService.getValueByKey(SETTING_KEYS.TWILIO_SMS_ACCOUNT_SID);
    const authToken = SettingService.getValueByKey(SETTING_KEYS.TWILIO_SMS_AUTH_TOKEN);
    const senderNumber = SettingService.getValueByKey(SETTING_KEYS.TWILIO_SMS_SENDER_NUMBER);
    if (!accountSid || !authToken || !senderNumber) {
      throw new HttpException('Twilio not configured yet', 422);
    }
    return {
      enabled, accountSid, authToken, senderNumber
    };
  }

  public async sendTwilioSms(body: string, recipientNumber: string) {
    const {
      enabled, accountSid, authToken, senderNumber
    } = await this.getSettingsTwilio();
    if (!enabled) {
      return;
    }
    try {
      // eslint-disable-next-line global-require
      const client = require('twilio')(accountSid, authToken);
      await client.messages.create({
        body,
        from: senderNumber,
        to: recipientNumber
      });
    } catch (e) {
      this.logger.error(e?.message || e, { context: 'send-twilio-sms.service' });
      throw new HttpException('Invalid phone number', 422);
    }
  }
}
