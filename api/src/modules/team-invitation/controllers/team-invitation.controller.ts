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
  Param
} from '@nestjs/common';
import { RoleGuard } from 'src/modules/auth/guards';
import { DataResponse } from 'src/kernel';
import { CurrentUser, Roles } from 'src/modules/auth';
import { UserDto } from 'src/modules/user/dtos';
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
}
