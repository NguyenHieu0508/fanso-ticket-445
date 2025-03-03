import { Document, Types } from 'mongoose';

export class NotificationMessageModel extends Document {
  conversationId: Types.ObjectId;

  totalNotReadMessage: number;

  recipientId: Types.ObjectId;

  lastSeenMessage : Date;

  createdAt: Date;

  updatedAt: Date;
}
