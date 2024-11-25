import {
  Controller, Post, Param, Body, Get,
  Delete,
  Query,
  Put,
  HttpCode,
  HttpStatus,
  UseGuards,
  UseInterceptors,
  UsePipes,
  ValidationPipe
} from '@nestjs/common';
import { DataResponse, PageableData, getConfig } from 'src/kernel';
import { Roles } from 'src/modules/auth';
import { RoleGuard } from 'src/modules/auth/guards';
import { FileDto, FileUploadInterceptor, FileUploaded } from 'src/modules/file';
import { S3ObjectCannelACL, Storage } from 'src/modules/storage/contants';
import { TeamDto } from '../dtos';
import { CreateTeamPayload, TeamSearchRequest } from '../payloads';
import { TeamService, TeamSearchService } from '../services';

@Controller('admin/team')
export class AdminTeamController {
  constructor(
    private readonly teamService: TeamService,
    private readonly teamSearchService: TeamSearchService

  ) {}

  @Post()
  @HttpCode(HttpStatus.OK)
  @Roles('admin')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async createTeam(
    @Body() payload : CreateTeamPayload
  ) {
    const data = await this.teamService.createTeam(payload);
    return DataResponse.ok(data);
  }

  // @Put(':teamId')
  // async addAthleteToRoster(@Param('teamId') teamId: string, @Param('athleteId') athleteId: string) {
  //   return this.teamService.addAthleteToRoster(teamId, athleteId);
  // }

  // @Put(':teamId/roster/:athleteId/remove')
  // async removeAthleteFromRoster(@Param('teamId') teamId: string, @Param('athleteId') athleteId: string) {
  //   return this.teamService.removeAthleteFromRoster(teamId, athleteId);
  // }
  @Delete(':teamId')
  @HttpCode(HttpStatus.OK)
  @Roles('admin')
  @UseGuards(RoleGuard)
  async removeTeam(@Param('teamId') teamId: string) {
    const data = await this.teamService.removeTeam(teamId);
    return DataResponse.ok(data);
  }

  @Get('/:teamId/view')
  @HttpCode(HttpStatus.OK)
  @Roles('admin')
  @UseGuards(RoleGuard)
  async getTeam(@Param('teamId') teamId: string) {
    const data = await this.teamSearchService.getTeamById(teamId);
    return DataResponse.ok(data);
  }

  @Get('/search')
  @HttpCode(HttpStatus.OK)
  @Roles('admin')
  @UseGuards(RoleGuard)
  async searchTeams(@Query() req: TeamSearchRequest): Promise<DataResponse<PageableData<TeamDto>>> {
    const data = await this.teamSearchService.search(req);
    return DataResponse.ok(data);
  }

  @HttpCode(HttpStatus.OK)
  @Roles('admin')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  @Put('/:teamId')
  async updateTeam(
    @Param('teamId') teamId: string,
    @Body()payload : CreateTeamPayload
  ) {
    const data = await this.teamService.updateTeam(teamId, payload);
    return DataResponse.ok(data);
  }

  @Post('/:teamId/poster/upload')
  @HttpCode(HttpStatus.OK)
  @Roles('admin')
  @UseGuards(RoleGuard)
  @UseInterceptors(
    FileUploadInterceptor('flie', 'team-poster', {
      destination: getConfig('file').teamPosterDir,
      uploadImmediately: true,
      acl: S3ObjectCannelACL.PublicRead,
      server: Storage.S3
    })
  )
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async uploadTeamPoster(
    @FileUploaded() file: FileDto,
    @Param('teamId') teamId: string
  ): Promise<any> {
    await this.teamService.updatePoster(teamId, file);
    return DataResponse.ok({
      ...file,
      url: file.getUrl()
    });
  }

  @Post('/:teamId/logo/upload')
  @HttpCode(HttpStatus.OK)
  @Roles('admin')
  @UseGuards(RoleGuard)
  @UseInterceptors(
    FileUploadInterceptor('file', 'team-logo', {
      destination: getConfig('file').teamLogoDir,
      uploadImmediately: true,
      acl: S3ObjectCannelACL.PublicRead,
      server: Storage.S3
    })
  )
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async uploadTeamLogo(
    @FileUploaded() file: FileDto,
    @Param('teamId') teamId: string
  ): Promise<any> {
    await this.teamService.updateLogo(teamId, file);
    return DataResponse.ok({
      ...file,
      url: file.getUrl()
    });
  }

  @Post('/:teamId/support-banner/upload')
  @HttpCode(HttpStatus.OK)
  @Roles('admin')
  @UseGuards(RoleGuard)
  @UseInterceptors(
    FileUploadInterceptor('file', 'team-banner-support', {
      destination: getConfig('file').teamBannerSupportDir,
      uploadImmediately: true,
      acl: S3ObjectCannelACL.PublicRead,
      server: Storage.S3
    })
  )
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async uploadTeamBannerSupport(
    @FileUploaded() file: FileDto,
    @Param('teamId') teamId: string
  ): Promise<any> {
    await this.teamService.updateBanner(teamId, file);
    return DataResponse.ok({
      ...file,
      url: file.getUrl()
    });
  }
}
