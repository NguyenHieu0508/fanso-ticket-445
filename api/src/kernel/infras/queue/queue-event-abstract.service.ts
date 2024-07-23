import { QueueEvent } from './constants';

export abstract class QueueEventServiceAbstract {
  abstract subscribe(
    topic: string,
    eventName: string,
    handler: Function
  ): Promise<void>;

  abstract publish({ data }: QueueEvent<Record<string, any>>): Promise<void>;
}
