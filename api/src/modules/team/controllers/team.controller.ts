import {
  Controller, Param, Get,
  HttpCode,
  HttpStatus,
  UseGuards,
  UsePipes,
  ValidationPipe
} from '@nestjs/common';
import { LoadUser } from 'src/modules/auth/guards';
import { DataResponse } from 'src/kernel';
import { CurrentUser } from 'src/modules/auth';
import { UserDto } from 'src/modules/user/dtos';
import { TeamService } from '../services';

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

// @Put(':teamId')
//   async updateTeam(@Param('teamId') teamId: string, @Body() updateTeamDto: Partial<Team>) {
//     return this.teamService.updateTeam(teamId, updateTeamDto);
//   }
}
