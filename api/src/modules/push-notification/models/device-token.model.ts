import { Document } from 'mongoose';
import { ObjectId } from 'mongodb';

export class DeviceTokenModel extends Document {
  userId: ObjectId;

  token: string;

  platform: 'web' | 'ios-pwa' | 'android';

  createdAt: Date;

  lastUsedAt: Date;
}
