import { Injectable, Inject } from '@nestjs/common';
import { Model, Types } from 'mongoose';
import { PerformerService } from 'src/modules/performer/services';
import { StateService } from 'src/modules/utils/services';
import slugify from 'slugify';
import { PerformerDto } from 'src/modules/performer/dtos';
import { ALIAS_MODEL_PROVIDER } from '../providers';
import { AliasModel } from '../models/alias.model';

@Injectable()
export class SlugService {
  constructor(
    @Inject(ALIAS_MODEL_PROVIDER)
    private readonly AliasUrlModel: Model<AliasModel>,
    private readonly performerService : PerformerService,
    private readonly stateService : StateService
  ) {}

  async create(payload: {
    entityType: 'school' | 'performer' | 'college' | 'district';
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
    entityType: 'school' | 'performer' | 'college' | 'district',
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
    if (entityType === 'performer') return '/ca/lausd/LincolnHS/dan_gould';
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

  async checkIsState(state: string) {
    return this.stateService.checkIsState('US', state);
  }

  async checkIsSport(sport: string) {
    return this.performerService.checkIsSport(sport);
  }

  async buildDefaultAlias(performer: PerformerDto): Promise<string> {
    const baseName = performer.name || performer.username;
    const baseSlug = slugify(baseName, { lower: true, strict: true });
    const exists = await this.AliasUrlModel.exists({ slug: baseSlug });
    if (!exists) return baseSlug;

    let schoolPart = '';
    if (performer.educationType === 'College') {
      const schoolId = performer?.educationInfo.id;
      if (schoolId) {
        const school = await this.performerService.findSchoolById(schoolId);
        schoolPart = slugify(school.displayName || school.slug, { lower: true, strict: true });
      }
    } else if (performer.educationType === 'High School') {
      schoolPart = slugify(performer.schoolName || performer.schoolState, { lower: true, strict: true });
    }

    if (schoolPart) {
      const slugWithSchool = `${baseSlug}-${schoolPart}`;
      const existsWithSchool = await this.AliasUrlModel.exists({ slug: slugWithSchool });
      if (!existsWithSchool) return slugWithSchool;
    }
    // can't generate base on school => random
    let finalSlug = '';
    let suffixCount = 1;
    do {
      const randomSuffix = Math.floor(1000 + Math.random() * 9000); // 4 chữ số
      finalSlug = `${baseSlug}-${randomSuffix}`;
      suffixCount += 1;
      if (suffixCount > 10) break;
    // eslint-disable-next-line no-await-in-loop
    } while (await this.AliasUrlModel.exists({ slug: finalSlug }));
    return finalSlug;
  }
}
