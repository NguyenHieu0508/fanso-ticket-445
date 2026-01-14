import { Connection } from 'mongoose';
import { MONGO_DB_PROVIDER } from 'src/kernel';
import { SuggestedTopicSchema, SuggestedTopicViewSchema } from '../schemas';

export const SUGGESTED_TOPIC_PROVIDER = 'SUGGESTED_TOPIC_PROVIDER';
export const SUGGESTED_TOPIC_VIEW_PROVIDER = 'SUGGESTED_TOPIC_VIEW_PROVIDER';

export const suggestedTopicProviders = [
  {
    provide: SUGGESTED_TOPIC_PROVIDER,
    useFactory: (connection: Connection) => connection.model('SuggestedTopic', SuggestedTopicSchema),
    inject: [MONGO_DB_PROVIDER]
  },
  {
    provide: SUGGESTED_TOPIC_VIEW_PROVIDER,
    useFactory: (connection: Connection) => connection.model('SuggestedTopicView', SuggestedTopicViewSchema),
    inject: [MONGO_DB_PROVIDER]
  }
];
