import {
  Controller,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
  UsePipes,
  ValidationPipe,
  Get,
  Param,
  Put
} from '@nestjs/common';
import { DataResponse } from 'src/kernel';
import { CurrentUser, Roles } from 'src/modules/auth';
import { RoleGuard } from 'src/modules/auth/guards';
import { UserDto } from 'src/modules/user/dtos';
import { TeamSchedulePayload } from '../payloads';
import { TeamScheduleService } from '../services/team-schedule.service';

@Controller('schedule/team')
export class TeamScheduleController {
  constructor(
    private readonly teamScheduleService: TeamScheduleService
  ) { }

  @Get('/:teamId')
  @HttpCode(HttpStatus.OK)
  async getTeam(
    @Param('teamId') teamId: string
  ) {
    const data = await this.teamScheduleService.findByTeamId(teamId);
    return DataResponse.ok(data);
  }

  @Put('/:teamId')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async update(
    @Param('teamId') teamId: string,
    @Body() payload: TeamSchedulePayload[],
    @CurrentUser() user: UserDto
  ) {
    const data = await this.teamScheduleService.update(teamId, payload, user);
    return DataResponse.ok(data);
  }

  // @HttpCode(HttpStatus.OK)
  // @Roles('performer')
  // @UseGuards(RoleGuard)
  // @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  // @Put('/:teamId')
  // async updateTeam(
  //   @Param('teamId') teamId: string,
  //   @Body() payload: CreateTeamPayload
  // ) {
  //   const data = await this.teamService.updateTeam(teamId, payload);
  //   return DataResponse.ok(data);
  // }
}
