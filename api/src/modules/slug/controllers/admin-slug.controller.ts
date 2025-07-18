import {
  Controller,
  Post,
  Get,
  Query,
  Body,
  Param,
  Delete,
  HttpCode,
  HttpStatus
} from '@nestjs/common';
import { Types } from 'mongoose';
import { SlugService } from '../services/slug.service';

@Controller('admin/slug')
export class SlugAdminController {
  constructor(private readonly aliasService: SlugService) {}

  @Post()
  async create(
    @Body()
      payload: {
      entityType: 'school' | 'performer' | 'college' | 'district';
      entityId: string;
      slug: string;
      isPrimary?: boolean;
    }
  ) {
    return this.aliasService.create({
      entityType: payload.entityType,
      entityId: new Types.ObjectId(payload.entityId),
      slug: payload.slug,
      isPrimary: payload.isPrimary
    });
  }

  @Get('by-entity')
  async getByEntity(
    @Query('entityType') entityType: string,
    @Query('entityId') entityId: string
  ) {
    return this.aliasService.findByEntity(
      entityType as any,
      new Types.ObjectId(entityId)
    );
  }

  @Get(':slug')
  async getBySlug(@Param('slug') slug: string) {
    return this.aliasService.findBySlug(slug);
  }

  @Post(':id/set-primary')
  @HttpCode(HttpStatus.OK)
  async setPrimary(@Param('id') id: string) {
    await this.aliasService.setPrimary(id);
    return { success: true };
  }

  @Delete(':id')
  @HttpCode(HttpStatus.OK)
  async delete(@Param('id') id: string) {
    await this.aliasService.deleteById(id);
    return { success: true };
  }
}
