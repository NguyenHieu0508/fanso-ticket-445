import { Injectable, Inject, forwardRef } from '@nestjs/common';
import { QueueEventService } from 'src/kernel';
import { QueueEvent } from 'src/kernel/infras/queue/constants';
import { SETTING_CHANNEL, SETTING_KEYS } from 'src/modules/settings/constants';
import { SettingDto } from 'src/modules/settings/dtos';
import { TalkjsService } from '../services/talkjs.service';

const TALKJS_SETTINGS_UPDATE_TOPIC = 'TALKJS_SETTINGS_UPDATE_TOPIC';

@Injectable()
export class TalkjsSettingsListener {
  constructor(
    private readonly queueEventService: QueueEventService,
    @Inject(forwardRef(() => TalkjsService))
    private readonly talkjsService: TalkjsService
  ) {
    this.queueEventService.subscribe(
      SETTING_CHANNEL,
      TALKJS_SETTINGS_UPDATE_TOPIC,
      this.subscribe.bind(this)
    );
  }

  private async subscribe({ data: event }: QueueEvent<Record<string, any>>): Promise<void> {
    const { key, value, oldValue } = event.data as SettingDto;
    if (event.eventName !== 'update') return;

    // Only clear cache when TalkJS-related settings are updated
    if (![
      SETTING_KEYS.TALKJS_APP_ID,
      SETTING_KEYS.TALKJS_SECRET_KEY,
      SETTING_KEYS.TALKJS_ENABLED
    ].includes(key)) {
      return;
    }

    // Only clear cache if the value actually changed
    if (`${value}` === `${oldValue}`) return;

    // Clear the TalkJS settings cache
    this.talkjsService.clearSettingsCache();
  }
}
