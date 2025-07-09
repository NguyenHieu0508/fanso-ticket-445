import { Document, Types } from 'mongoose';

export class AliasModel extends Document {
  entityType: 'school' | 'athlete' | 'college' | 'district';

  entityId: Types.ObjectId;

  slug: string;

  isPrimary: boolean;

  createdAt: Date;
}
