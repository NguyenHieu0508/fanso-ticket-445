import { Inject, Injectable, forwardRef } from '@nestjs/common';
import { QueueEventService } from 'src/kernel';
import { EVENT } from 'src/kernel/constants';
import { QueueEvent } from 'src/kernel/infras/queue/constants';
import { DELETE_CATEGORY_CHANNEL } from 'src/modules/performer/constants';
import { PerformerCategoryDto } from '../dtos';
import { PerformerService } from '../services';

const DELETE_CATEGORY_TOPIC = 'DELETE_CATEGORY_TOPIC';

@Injectable()
export class CategoryDeletedListener {
  constructor(
    private readonly queueEventService: QueueEventService,
    @Inject(forwardRef(() => PerformerService))
    private readonly performerService: PerformerService
  ) {
    this.queueEventService.subscribe(
      DELETE_CATEGORY_CHANNEL,
      DELETE_CATEGORY_TOPIC,
      this.handler.bind(this)
    );
  }

  public async handler({ data: event }: QueueEvent<Record<string, any>>) {
    if (![EVENT.DELETED].includes(event.eventName)) {
      return;
    }
    const {
      _id: categoryId
    } = event.data as PerformerCategoryDto;
    await this.performerService.updatePerformerCategory(categoryId);
  }
}
