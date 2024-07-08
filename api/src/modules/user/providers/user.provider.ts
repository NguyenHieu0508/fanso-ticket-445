import { Connection } from 'mongoose';
import { MONGO_DB_PROVIDER } from 'src/kernel';
import { UserSchema } from '../schemas/user.schema';
import { InfoSchema } from '../schemas/info.schema';

export const USER_MODEL_PROVIDER = 'USER_MODEL';

export const userProviders = [
  {
    provide: USER_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('User', UserSchema),
    inject: [MONGO_DB_PROVIDER]
  }
];

export const USER_INFO_MODEL_PROVIDER = 'USER_INFO_MODEL';

export const userInfoProviders = [
  {
    provide: USER_INFO_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('UserInfo', InfoSchema),
    inject: [MONGO_DB_PROVIDER]
  }
];
