import { Injectable, Inject } from '@nestjs/common';
import { Model, Types } from 'mongoose';
import { PerformerService } from 'src/modules/performer/services';
import { ALIAS_MODEL_PROVIDER } from '../providers';
import { AliasModel } from '../models/alias.model';

@Injectable()
export class SlugService {
  constructor(
    @Inject(ALIAS_MODEL_PROVIDER)
    private readonly AliasUrlModel: Model<AliasModel>,
    private readonly performerService : PerformerService
  ) {}

  async create(payload: {
    entityType: 'school' | 'athlete' | 'college' | 'district';
    entityId: Types.ObjectId;
    slug: string;
    isPrimary?: boolean;
  }): Promise<AliasModel> {
    const doc = new this.AliasUrlModel({
      entityType: payload.entityType,
      entityId: payload.entityId,
      slug: payload.slug,
      isPrimary: payload.isPrimary ?? false,
      createdAt: new Date()
    });
    return doc.save();
  }

  async findBySlug(slug: string): Promise<AliasModel | null> {
    return this.AliasUrlModel.findOne({ slug });
  }

  async findByEntity(
    entityType: 'school' | 'athlete' | 'college' | 'district',
    entityId: Types.ObjectId
  ): Promise<AliasModel[]> {
    return this.AliasUrlModel.find({ entityType, entityId }).sort({ isPrimary: -1, createdAt: -1 });
  }

  async deleteById(id: string): Promise<void> {
    await this.AliasUrlModel.findByIdAndDelete(id);
  }

  async setPrimary(id: string): Promise<void> {
    const current = await this.AliasUrlModel.findById(id);
    if (!current) return;

    // Reset tất cả slug khác của entity về isPrimary: false
    await this.AliasUrlModel.updateMany(
      {
        entityType: current.entityType,
        entityId: current.entityId
      },
      { $set: { isPrimary: false } }
    );

    current.isPrimary = true;
    await current.save();
  }

  async generateCanonicalUrl(entityType: string): Promise<string> {
    if (entityType === 'school') return '/ca/lausd/LincolnHS';
    if (entityType === 'athlete') return '/ca/lausd/LincolnHS/dan_gould';
    if (entityType === 'college') return '/stanford';
    return '/';
  }

  async updatePrimarySlug(entityType: string, entityId: Types.ObjectId, newSlug: string) {
    await this.AliasUrlModel.updateMany({ entityType, entityId }, { $set: { isPrimary: false } });
    return this.AliasUrlModel.create({
      entityType,
      entityId,
      slug: newSlug,
      isPrimary: true,
      createdAt: new Date()
    });
  }

  async checkIsCollege(college: string) {
    return this.performerService.checkIsCollege(college);
  }
}
