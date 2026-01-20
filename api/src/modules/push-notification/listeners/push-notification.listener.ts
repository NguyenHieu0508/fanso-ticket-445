import { Injectable } from '@nestjs/common';
import { QueueEventService } from 'src/kernel';
import { QueueEvent } from 'src/kernel/infras/queue/constants';
import {
  PUSH_NOTIFICATION_CHANNEL,
  PUSH_NOTIFICATION_EVENT,
  SendPushNotificationEvent,
  SendMultiplePushNotificationEvent
} from '../constants';
import { PushNotificationService } from '../services/push-notification.service';

const PUSH_NOTIFICATION_TOPIC = 'PUSH_NOTIFICATION_TOPIC';

@Injectable()
export class PushNotificationListener {
  constructor(
    private readonly queueEventService: QueueEventService,
    private readonly pushNotificationService: PushNotificationService
  ) {
    this.queueEventService.subscribe(
      PUSH_NOTIFICATION_CHANNEL,
      PUSH_NOTIFICATION_TOPIC,
      this.handlePushNotificationEvent.bind(this)
    );
  }

  /**
   * Handle push notification events from the queue
   */
  private async handlePushNotificationEvent({
    data: event
  }: QueueEvent<Record<string, any>>): Promise<void> {
    try {
      switch (event.eventName) {
        case PUSH_NOTIFICATION_EVENT.SEND: {
          const { userId, payload } = event.data as SendPushNotificationEvent;
          await this.pushNotificationService.sendToUser(userId, payload);
          break;
        }

        case PUSH_NOTIFICATION_EVENT.SEND_MULTIPLE: {
          const { userIds, payload } = event.data as SendMultiplePushNotificationEvent;
          await this.pushNotificationService.sendToUsers(userIds, payload);
          break;
        }

        default:
          break;
      }
    } catch (error) {
      // Silently handle errors - push notifications should not break the queue
    }
  }
}
