import { Injectable, Inject } from '@nestjs/common';
import { Model, Types } from 'mongoose';
import { PerformerService, SchoolService } from 'src/modules/performer/services';
import { TeamService } from 'src/modules/team/services';
import slugify from 'slugify';
import { PerformerDto } from 'src/modules/performer/dtos';
import { EntityNotFoundException } from 'src/kernel';
import { ALIAS_MODEL_PROVIDER } from '../providers';
import { AliasModel } from '../models/alias.model';
import { AliasGeneratePayload, AliasSearchPayload } from '../payloads';
import { RESERVED_KEYWORDS } from '../constants';
import { AliasDto } from '../dtos';

@Injectable()
export class AliasService {
  constructor(
    @Inject(ALIAS_MODEL_PROVIDER)
    private readonly AliasUrlModel: Model<AliasModel>,
    private readonly performerService : PerformerService,
    private readonly teamService : TeamService,
    private readonly schoolService : SchoolService
  ) {}

  async create(performer : PerformerDto, payload:AliasGeneratePayload): Promise<AliasModel> {
    if (RESERVED_KEYWORDS.includes(payload.alias)) {
      throw new Error('The alias you selected contains a restricted word. Please choose another one.');
    }
    const doc = new this.AliasUrlModel({
      ...payload,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    return doc.save();
  }

  private async mapDataFromEntityType(alias: any): Promise<any> {
    let entityInfo: any;
    switch (alias.entityType) {
      case 'performer': {
        entityInfo = await this.performerService.findById(alias.entityId);
        if (!entityInfo) throw new EntityNotFoundException('Performer not found');
        if (entityInfo.educationType === 'College') {
          // Do something if needed
        } else if (entityInfo.educationType === 'High School') {
          // Do something if needed
        }
        break;
      }
      case 'team': {
        entityInfo = await this.teamService.findById(alias.entityId);
        if (!entityInfo) throw new EntityNotFoundException('Team not found');
        break;
      }
      case 'college': {
        entityInfo = await this.schoolService.findBySlug(alias.entityId);
        if (!entityInfo) throw new EntityNotFoundException('College not found');
        break;
      }
      default:
        break;
    }
    const dto = new AliasDto(alias);
    dto.entityInfo = entityInfo;
    return dto;
  }

  async findBySlug(alias: string): Promise<AliasModel | null> {
    const data = await this.AliasUrlModel.findOne({ alias });
    if (!data) {
      throw new EntityNotFoundException('Alias not found');
    }
    const aliasDto = await this.mapDataFromEntityType(data);
    return aliasDto;
  }

  public async findByEntity(
    req: AliasSearchPayload
  ): Promise<AliasDto> {
    const query = {
      ...req
    } as any;
    const alias = await this.AliasUrlModel.findOne(query);
    if (!alias) {
      throw new EntityNotFoundException('Alias not found');
    }
    const aliasDto = await this.mapDataFromEntityType(alias);
    return aliasDto;
  }

  async checkExistsAlias(alias: string): Promise<boolean> {
    const exists = await this.AliasUrlModel.exists({ alias });
    return !!exists;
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
