import {
  Controller,
  HttpCode,
  HttpStatus,
  UseGuards,
  UsePipes,
  ValidationPipe,
  Body,
  Post,
  Get,
  Param,
  UseInterceptors
} from '@nestjs/common';
import { RoleGuard } from 'src/modules/auth/guards';
import { DataResponse, getConfig } from 'src/kernel';
import { CurrentUser, Roles } from 'src/modules/auth';
import { UserDto } from 'src/modules/user/dtos';
import { S3ObjectCannelACL, Storage } from 'src/modules/storage/contants';
import { FileDto, FileUploaded, FileUploadInterceptor } from 'src/modules/file';
import { TeamInvitationService } from '../services';
import { CreateTeamInvitationPayload } from '../payload';

@Controller('team-invitation')
export class TeamInvitationController {
  constructor(
    private readonly teamInvitationService: TeamInvitationService
  ) { }

  @Post()
  @HttpCode(HttpStatus.OK)
  @UseGuards(RoleGuard)
  @Roles('performer')
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async create(
    @CurrentUser() user: UserDto,
    @Body() payload: CreateTeamInvitationPayload
  ) {
    const data = await this.teamInvitationService.create(user, payload);
    return DataResponse.ok(data);
  }

  @Get('/:code/view')
  @HttpCode(HttpStatus.OK)
  async findByCode(
    @Param('code') code: string
  ) {
    const data = await this.teamInvitationService.findByCode(code);
    return DataResponse.ok(data);
  }

  @Post('/logo/upload')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RoleGuard)
  @Roles('performer')
  @UseInterceptors(
    FileUploadInterceptor('file', 'team-logo', {
      destination: getConfig('file').teamLogoDir,
      uploadImmediately: true,
      acl: S3ObjectCannelACL.PublicRead,
      server: Storage.S3
    })
  )
  async uploadLogo(
    @FileUploaded() file: FileDto
  ): Promise<any> {
    await this.teamInvitationService.validatePhoto(file);
    return DataResponse.ok({
      ...file,
      url: file.getUrl()
    });
  }

  @Post('/poster/upload')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  @UseInterceptors(
    FileUploadInterceptor('file', 'team-poster', {
      destination: getConfig('file').teamPosterDir,
      uploadImmediately: true,
      acl: S3ObjectCannelACL.PublicRead,
      server: Storage.S3
    })
  )
  async uploadPoster(
    @FileUploaded() file: FileDto
  ): Promise<any> {
    await this.teamInvitationService.validatePhoto(file);
    return DataResponse.ok({
      ...file,
      url: file.getUrl()
    });
  }
}
