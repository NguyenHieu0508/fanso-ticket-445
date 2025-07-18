import { Document, Types } from 'mongoose';

export class AliasModel extends Document {
  entityType: 'school' | 'performer' | 'college' | 'district';

  entityId: Types.ObjectId;

  alias: string;

  isPrimary: boolean;

  createdAt: Date;

  updatedAt: Date;
}
