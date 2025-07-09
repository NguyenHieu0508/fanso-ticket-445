import { Connection } from 'mongoose';
import { MONGO_DB_PROVIDER } from 'src/kernel';
import { AliasSchema } from '../schemas/alias.schema';

export const ALIAS_MODEL_PROVIDER = 'ALIAS_MODEL_PROVIDER';

export const aliasProviders = [
  {
    provide: ALIAS_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('alias', AliasSchema),
    inject: [MONGO_DB_PROVIDER]
  }
];
