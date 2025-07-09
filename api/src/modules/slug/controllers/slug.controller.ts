import {
  Controller, Get, Post, Param, Delete, Query,
  NotFoundException,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe
} from '@nestjs/common';
import { Types } from 'mongoose';
import { DataResponse } from 'src/kernel';
import { SlugService } from '../services/slug.service';

@Controller('slug')
export class SlugController {
  constructor(
    private readonly slugService: SlugService,
    private readonly aliasService: SlugService

  ) {}

  @Get(':slug')
  async getBySlug(@Param('slug') slug: string) {
    return this.slugService.findBySlug(slug);
  }

  @Get(':slug')
  async resolveSlug(@Param('slug') slug: string) {
    const aliasEntry = await this.slugService.findBySlug(slug);
    if (!aliasEntry) throw new NotFoundException('slug not found');

    return {
      entityType: aliasEntry.entityType,
      entityId: aliasEntry.entityId,
      canonicalUrl: this.slugService.generateCanonicalUrl(aliasEntry.entityType)
    };
  }

  @Get('/check-college/:college')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async checkIsCollege(
    @Param('college') college: string
  ) {
    const data = await this.slugService.checkIsCollege(college);
    return DataResponse.ok(data);
  }

  @Get()
  async getByEntity(
    @Query('entityType') entityType: string,
    @Query('entityId') entityId: string
  ) {
    return this.slugService.findByEntity(entityType as any, new Types.ObjectId(entityId));
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    return this.slugService.deleteById(id);
  }

  @Post(':id/set-primary')
  async setPrimary(@Param('id') id: string) {
    await this.slugService.setPrimary(id);
    return { success: true };
  }
}
