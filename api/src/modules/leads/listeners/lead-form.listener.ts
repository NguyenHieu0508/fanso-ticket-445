import { Injectable } from '@nestjs/common';
import axios from 'axios';
import { QueueEventService } from 'src/kernel';
import { EVENT } from 'src/kernel/constants';
import { QueueEvent } from 'src/kernel/infras/queue/constants';
import { LEAD_FORM_CREATE_CHANNEL } from 'src/modules/leads/constants';
import { DBLoggerService } from 'src/modules/logger';
import { SettingService } from 'src/modules/settings';
import { SETTING_KEYS } from 'src/modules/settings/constants';

const LEAD_FORM_CHANNEL = 'LEAD_FORM_CHANNEL';

@Injectable()
export class LeadFormListener {
  constructor(
    private readonly queueEventService: QueueEventService,
    private readonly logger: DBLoggerService
  ) {
    this.queueEventService.subscribe(
      LEAD_FORM_CREATE_CHANNEL,
      LEAD_FORM_CHANNEL,
      this.handlePostDataToHubSpot.bind(this)
    );
  }

  private getHubSpotSettings() {
    const enabled = SettingService.getValueByKey(SETTING_KEYS.HUBSPOT_ENABLED);
    const accessToken = SettingService.getValueByKey(SETTING_KEYS.HUBSPOT_ACCESS_TOKEN);
    const portalId = SettingService.getValueByKey(SETTING_KEYS.HUBSPOT_PORTAL_ID);
    const formGuid = SettingService.getValueByKey(SETTING_KEYS.HUBSPOT_FORM_GUID);

    return {
      enabled,
      accessToken,
      portalId,
      formGuid
    };
  }

  public async handlePostDataToHubSpot({ data: event }: QueueEvent<Record<string, any>>) {
    if (![EVENT.CREATED].includes(event.eventName)) {
      return;
    }
    const { payload } = event.data;
    const {
      enabled, accessToken, portalId, formGuid
    } = this.getHubSpotSettings();
    if (!enabled || !portalId || !formGuid) return;

    try {
      let baseUrl = `https://api.hsforms.com/submissions/v3/integration/submit/${portalId}/${formGuid}`;
      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      };
      if (accessToken) {
        headers.Authorization = `Bearer ${accessToken}`;
        baseUrl = `https://api.hsforms.com/submissions/v3/integration/secure/submit/${portalId}/${formGuid}`;
      }

      await axios.post(
        baseUrl,
        {
          fields: [
            { name: 'firstname', value: payload?.firstName || '' },
            { name: 'lastname', value: payload?.lastName || '' },
            { name: 'email', value: payload?.email || '' },
            { name: 'mobilephone', value: payload?.phone || '' },
            { name: 'company', value: payload?.school || '' },
            { name: 'event', value: payload?.eventName || '' },
            { name: 'team', value: payload?.teamName || '' }
          ],
          submittedAt: Date.now()
        },
        { headers }
      );
    } catch (error) {
      this.logger.error(error.response?.data || error.message, { context: 'lead-form.listener' });
    }
  }
}
