import { Connection } from 'mongoose';
import { MONGO_DB_PROVIDER } from 'src/kernel';
import {
  ChangeTokenLogSchema
} from '../schemas/change-token-log.schema';

export const CHANGE_TOKEN_LOGS = 'CHANGE_TOKEN_LOGS';

export const changeTokenLogsProviders = [
  {
    provide: CHANGE_TOKEN_LOGS,
    useFactory: (connection: Connection) => connection.model('ChangeTokenLogs', ChangeTokenLogSchema),
    inject: [MONGO_DB_PROVIDER]
  }
];
