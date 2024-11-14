import {
  Controller, Post, Param, Body, Get, Put
} from '@nestjs/common';
import { TeamService } from '../services';

@Controller('admin/teams')
export class AdminTeamController {
  constructor(private readonly teamService: TeamService) {}

  @Post()
  async createTeam(@Body() createTeamDto) {
    return this.teamService.createTeam(createTeamDto);
  }

  @Put(':teamId/roster/:athleteId')
  async addAthleteToRoster(@Param('teamId') teamId: string, @Param('athleteId') athleteId: string) {
    return this.teamService.addAthleteToRoster(teamId, athleteId);
  }

  @Get(':teamId')
  async getTeam(@Param('teamId') teamId: string) {
    return this.teamService.findById(teamId);
  }

  @Put(':teamId/roster/:athleteId/remove')
  async removeAthleteFromRoster(@Param('teamId') teamId: string, @Param('athleteId') athleteId: string) {
    return this.teamService.removeAthleteFromRoster(teamId, athleteId);
  }
}
