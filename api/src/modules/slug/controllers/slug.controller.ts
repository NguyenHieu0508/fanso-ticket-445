import {
  Controller, Get, Post, Param,
  NotFoundException,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe,
  UseGuards
} from '@nestjs/common';
import { DataResponse } from 'src/kernel';
import { PerformerDto } from 'src/modules/performer/dtos';
import { CurrentUser, Roles } from 'src/modules/auth';
import { RoleGuard } from 'src/modules/auth/guards';
import { SlugService } from '../services/slug.service';

@Controller('slug')
export class SlugController {
  constructor(
    private readonly slugService: SlugService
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

  @Get('/check-state/:state')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async checkIsState(
    @Param('state') state: string
  ) {
    const data = await this.slugService.checkIsState(state);
    return DataResponse.ok(data);
  }

  @Get('/check-sport/:sport')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async checkIsSport(
    @Param('sport') sport: string
  ) {
    const data = await this.slugService.checkIsSport(sport);
    return DataResponse.ok(data);
  }

  @Post('generate-alias')
  @UseGuards(RoleGuard)
  @Roles('performer')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async generateAlias(
    @CurrentUser() performer: PerformerDto
  ) {
    const slug = await this.slugService.buildDefaultAlias(performer);
    return { suggestedAlias: slug };
  }
}
