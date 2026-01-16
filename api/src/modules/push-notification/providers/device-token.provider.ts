import { Connection } from 'mongoose';
import { MONGO_DB_PROVIDER } from 'src/kernel';
import { DeviceTokenSchema } from '../schemas/device-token.schema';

export const DEVICE_TOKEN_MODEL_PROVIDER = 'DEVICE_TOKEN_MODEL_PROVIDER';

export const deviceTokenProviders = [
  {
    provide: DEVICE_TOKEN_MODEL_PROVIDER,
    useFactory: (connection: Connection) => connection.model('DeviceToken', DeviceTokenSchema),
    inject: [MONGO_DB_PROVIDER]
  }
];
