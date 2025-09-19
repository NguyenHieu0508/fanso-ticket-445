import { Injectable, HttpException } from '@nestjs/common';
import axios from 'axios';
import { DBLoggerService } from 'src/modules/logger';
import { SETTING_KEYS } from 'src/modules/settings/constants';
import { SettingService } from 'src/modules/settings/services';

@Injectable()
export class EmotiveService {
  constructor(
    private readonly logger: DBLoggerService
  ) { }

  private getSettingsEmotive() {
    const enabled = SettingService.getValueByKey(SETTING_KEYS.EMOTIVE_SMS_ENABLED);
    const apiKey = SettingService.getValueByKey(SETTING_KEYS.EMOTIVE_SMS_LIST_GROWTH_API_KEY);
    if (!enabled || !apiKey) {
      throw new HttpException('Emotive not configured yet', 422);
    }
    return {
      enabled, apiKey
    };
  }

  async upsertSubscriber(data: any) {
    const { apiKey } = this.getSettingsEmotive();
    try {
      const res = await axios.post(
        'https://api-gw.emotiveapp.co/sensus-webhook/v1/subscriber',
        data,
        { headers: { 'Content-Type': 'application/json', Authorization: `Token ${apiKey}` } }
      );

      return res.data;
    } catch (error) {
      this.logger.error('Emotive upsert subscriber failed', error?.response?.data ?? error?.message ?? error);
      throw new HttpException(error?.message || error, 422);
    }
  }
}
