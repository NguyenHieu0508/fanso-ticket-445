import {
  Controller, Get, Post, Param, Body,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe,
  UseGuards,
  Query
} from '@nestjs/common';
import { DataResponse } from 'src/kernel';
import { PerformerDto } from 'src/modules/performer/dtos';
import { CurrentUser, Roles } from 'src/modules/auth';
import { RoleGuard } from 'src/modules/auth/guards';
import { SlugService, AliasService } from '../services';
import { AliasSearchPayload } from '../payloads';
import { AliasDto } from '../dtos';

@Controller('slug')
export class SlugController {
  constructor(
    private readonly slugService: SlugService,
    private readonly aliasService: AliasService
  ) {}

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

  @Get('/alias-entity')
  @UseGuards(RoleGuard)
  @Roles('performer')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getPerformerAlias(
    @CurrentUser() performer: PerformerDto,
    @Query() req:AliasSearchPayload
  ): Promise<DataResponse<AliasDto>> {
    const data = await this.aliasService.findByEntity(req);
    return DataResponse.ok(data);
  }

  @Get('/alias/:alias')
  async getAlias(@Param('alias') alias: string) {
    const data = await this.aliasService.findBySlug(alias);
    return DataResponse.ok(data);
  }

  @Get('/check-alias/:alias')
  async checkAlias(@Param('alias') alias: string) {
    const data = await this.aliasService.checkExistsAlias(alias);
    return DataResponse.ok(data);
  }

  @Post('/user/default-alias')
  @UseGuards(RoleGuard)
  @Roles('performer')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async buildDefaultAlias(
    @CurrentUser() performer: PerformerDto
  ) {
    const slug = await this.slugService.buildDefaultAlias(performer);
    return { suggestedAlias: slug };
  }

  @Post('/user/generate-alias')
  @UseGuards(RoleGuard)
  @Roles('performer')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async generateAlias(
    @CurrentUser() performer: PerformerDto,
    @Body() payload : any
  ) {
    const data = await this.aliasService.create(performer, payload);
    return DataResponse.ok(data);
  }
}
