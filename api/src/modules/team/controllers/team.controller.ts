import {
  Controller, Param, Body, Get, Put
} from '@nestjs/common';
import { TeamService } from '../services';
import { Team } from '../schemas';

@Controller('teams')
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

  @Get(':teamId')
  async getTeam(@Param('teamId') teamId: string) {
    return this.teamService.findById(teamId);
  }

@Put(':teamId')
  async updateTeam(@Param('teamId') teamId: string, @Body() updateTeamDto: Partial<Team>) {
    return this.teamService.updateTeam(teamId, updateTeamDto);
  }
}
