import { Document, Types } from 'mongoose';

export class NotificationMessageModel extends Document {
  conversationId: Types.ObjectId;

  totalNotReadMessage: number;

  recipientId: Types.ObjectId;

  lastSeenMessage: Date;

  sendReminderCount: number;

  lastSentReminderAt: Date;

  createdAt: Date;

  updatedAt: Date;
}
