import {
  Controller, Param, Get,
  HttpCode,
  HttpStatus,
  UseGuards,
  UsePipes,
  ValidationPipe,
  Body,
  Put,
  Post,
  UseInterceptors,
  Query,
  Res,
  Request
} from '@nestjs/common';
import { Response } from 'express';
import { LoadUser, RoleGuard } from 'src/modules/auth/guards';
import { DataResponse, PageableData, getConfig } from 'src/kernel';
import { CurrentUser, Roles } from 'src/modules/auth';
import { UserDto } from 'src/modules/user/dtos';
import { FileUploadInterceptor, FileUploaded, FileDto } from 'src/modules/file';
import { S3ObjectCannelACL, Storage } from 'src/modules/storage/contants';
import { ModerationSearchRequest } from 'src/modules/moderation/payloads/moderation.payload';
import { TeamService, TeamSearchService } from '../services';
import {
  CreateTeamPayload, ResponseJoinTeamPayload, TeamSearchRequest, UpdateTeamPayload
} from '../payloads';
import { TeamDto } from '../dtos';
import { StripCommissionInterceptor } from '../interceptors/strip-commission.interceptor';

@Controller('team')
export class TeamController {
  constructor(
    private readonly teamService: TeamService,
    private readonly teamSearchService: TeamSearchService
  ) { }

  @Get('/:slug')
  @UseGuards(LoadUser)
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getTeam(
    @Param('slug') slug: string,
    @CurrentUser() user: UserDto
  ) {
    const data = await this.teamService.findBySlug(slug, user);
    return DataResponse.ok(data);
  }

  @Get('/user/search')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  async searchTeams(@Query() req: TeamSearchRequest): Promise<DataResponse<PageableData<TeamDto>>> {
    const data = await this.teamSearchService.search(req);
    return DataResponse.ok(data);
  }

  @Get('/:teamId/balances')
  @UseGuards(LoadUser)
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getTeamBalances(
    @Param('teamId') teamId: string,
    @CurrentUser() user: UserDto
  ): Promise<DataResponse<any>> {
    const data = await this.teamService.getTeamBalances(teamId, user);
    return DataResponse.ok(data);
  }

  @Get('/:teamId/supporters')
  @UseGuards(LoadUser)
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getTeamSupporters(
    @Param('teamId') teamId: string,
    @Query('limit') limit?: number,
    @Query('offset') offset?: number,
    @CurrentUser() user?: UserDto
  ): Promise<DataResponse<any>> {
    const data = await this.teamService.getTeamSupporters(teamId, {
      limit: limit || 100,
      offset: offset || 0
    }, user);
    return DataResponse.ok(data);
  }

  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  @UseInterceptors(StripCommissionInterceptor)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  @Put('/:teamId')
  async updateTeam(
    @Param('teamId') teamId: string,
    @Body() payload: UpdateTeamPayload
  ) {
    const data = await this.teamService.seftUpdateTeam(teamId, payload);
    return DataResponse.ok(data);
  }

  @Post()
  @HttpCode(HttpStatus.OK)
  @UseGuards(LoadUser)
  @UseInterceptors(StripCommissionInterceptor)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async userCreateTeam(
    @Body() payload: CreateTeamPayload
  ) {
    const data = await this.teamService.userCreateTeam(payload);
    return DataResponse.ok(data);
  }

  @Post('/:teamId/logo/upload')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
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

  @Post('/:teamId/poster/upload')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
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

  @Post('/:teamId/support-banner/upload')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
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

  @Post('/:teamId/add-rosters')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async addRoster(
    @Body() payload: any,
    @Param('teamId') teamId: string,
    @CurrentUser() manager: UserDto
  ) {
    const data = await this.teamService.addRosters(payload, teamId, manager._id);
    return DataResponse.ok(data);
  }

  @Post('/:teamId/add-staffs')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async addStaff(
    @Body() payload: any,
    @Param('teamId') teamId: string,
    @CurrentUser() manager: UserDto
  ) {
    const data = await this.teamService.addStaffs(payload, teamId, manager._id);
    return DataResponse.ok(data);
  }

  @Get('/accept-join-email/success')
  @UseGuards(LoadUser)
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async successJoinTeam(
    @Res() res: Response,
    @Query('invite') inviteCode: string
  ) {
    if (!inviteCode) {
      return res.render('404.html');
    }
    const responseUrl = await this.teamService.acceptJoinTeam(inviteCode);
    if (responseUrl) {
      return res.redirect(responseUrl);
    }
    return res.redirect(`${process.env.USER_URL}`);
  }

  @Post('/accept-join-dm/response')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async successDMJoinTeam(
    @Body() payload: ResponseJoinTeamPayload
  ) {
    const data = await this.teamService.respondJoinTeamInvitation(payload);
    return DataResponse.ok(data);
  }

  @Post('/member/:performerId/avatar/upload')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  @UseInterceptors(
    FileUploadInterceptor('avatar', 'avatar', {
      destination: getConfig('file').avatarDir,
      uploadImmediately: true,
      acl: S3ObjectCannelACL.PublicRead,
      server: Storage.S3
    })
  )
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async uploadMemberAvatar(
    @FileUploaded() file: FileDto,
    @CurrentUser() currentUser: UserDto,
    @Param('performerId') performerId: string
  ): Promise<any> {
    await this.teamService.uploadMemberAvatar(currentUser, performerId, file);
    return DataResponse.ok({
      ...file,
      url: file.getUrl()
    });
  }

  @Post('/member/:performerId/cover/upload')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  @UseInterceptors(
    FileUploadInterceptor('cover', 'cover', {
      destination: getConfig('file').coverDir,
      uploadImmediately: true,
      acl: S3ObjectCannelACL.PublicRead,
      server: Storage.S3
    })
  )
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async uploadMemberCover(
    @FileUploaded() file: FileDto,
    @CurrentUser() currentUser: UserDto,
    @Param('performerId') performerId: string
  ): Promise<any> {
    await this.teamService.uploadMemberCover(currentUser, performerId, file);
    return DataResponse.ok({
      ...file,
      url: file.getUrl()
    });
  }

  @Post('/csvbox/callhook')
  @HttpCode(HttpStatus.OK)
  async csvboxCallhook(
    @Body() payload: Record<string, string>[]
  ): Promise<any> {
    await this.teamService.csvboxCallhook(payload);
    return DataResponse.ok(true);
  }

  @Get('/feed/moderation/:slug')
  @UseGuards(RoleGuard)
  @Roles('performer')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getModerationTeamFeeds(
    @Param('slug') slug: string,
    @Query() query: ModerationSearchRequest,
    @CurrentUser() performer: UserDto,
    @Request() req: any
  ): Promise<DataResponse<PageableData<any>>> {
    const data = await this.teamSearchService.getModerationTeamFeeds(slug, query, performer, req.jwToken);
    return DataResponse.ok(data);
  }

  @Post('/:slug/toggle-moderation-status')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async toggleModerationStatus(
    @Param('slug') slug: string,
    @CurrentUser() user: UserDto
  ) {
    await this.teamService.toggleModerationBehaviorStatus(slug, user);
    return DataResponse.ok(true);
  }

  @Put('/:teamId/member/:memberId')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  async update(
    @Param('teamId') teamId: string,
    @Param('memberId') memberId: string,
    @CurrentUser() user: UserDto
  ) {
    const resp = await this.teamService.deleteMember(teamId, memberId, user);
    return DataResponse.ok(resp);
  }

  @Put('/:teamId/pin-feed/:feedId')
  @UseGuards(RoleGuard)
  @Roles('performer')
  @HttpCode(HttpStatus.OK)
  async pinFeed(
    @Param('teamId') teamId: string,
    @Param('feedId') feedId: string,
    @CurrentUser() user: UserDto
  ): Promise<DataResponse<any>> {
    const data = await this.teamService.handlePinFeed(teamId, feedId, user);
    return DataResponse.ok(data);
  }

  @Post('/:teamId/resend-invitation/:memberId')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  async reSendInvite(
    @Param('teamId') teamId: string,
    @Param('memberId') memberId: string,
    @CurrentUser() user: UserDto
  ) {
    const resp = await this.teamService.reSendInvite(teamId, memberId, user);
    return DataResponse.ok(resp);
  }

  @Get('/hs/:schoolName')
  @HttpCode(HttpStatus.OK)
  async findTeamsByHighSchoolName(
    @Param('schoolName') schoolName: string
  ) {
    const data = await this.teamService.findTeamsByHighSchoolName(schoolName);
    return DataResponse.ok(data);
  }

  @Get('/college/:collegeId')
  @HttpCode(HttpStatus.OK)
  async findTeamsByCollegeId(
    @Param('collegeId') collegeId: string
  ) {
    const data = await this.teamService.findTeamsByCollegeId(collegeId);
    return DataResponse.ok(data);
  }
}
