import {
  Controller, Param, Get,
  HttpCode,
  HttpStatus,
  UseGuards,
  UsePipes,
  ValidationPipe,
  Body,
  Put,
  Post
} from '@nestjs/common';
import { LoadUser, RoleGuard } from 'src/modules/auth/guards';
import { DataResponse } from 'src/kernel';
import { CurrentUser, Roles } from 'src/modules/auth';
import { UserDto } from 'src/modules/user/dtos';
import { TeamService } from '../services';
import { CreateTeamPayload, UpdateTeamPayload } from '../payloads';

@Controller('team')
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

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

  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  @Put('/:teamId')
  async updateTeam(
    @Param('teamId') teamId: string,
    @Body()payload : UpdateTeamPayload
  ) {
    const data = await this.teamService.seftUpdateTeam(teamId, payload);
    return DataResponse.ok(data);
  }

  @Post()
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async createTeam(
    @Body() payload : CreateTeamPayload
  ) {
    const data = await this.teamService.createTeam(payload);
    return DataResponse.ok(data);
  }
}
