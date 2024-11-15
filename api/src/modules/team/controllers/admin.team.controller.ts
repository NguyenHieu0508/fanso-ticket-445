import {
  Controller, Post, Param, Body, Get,
  Delete,
  Query,
  Put
} from '@nestjs/common';
import { DataResponse, PageableData } from 'src/kernel';
import { TeamService, TeamSearchService } from '../services';
import { CreateTeamPayload, TeamSearchRequest } from '../payloads';
import { TeamDto } from '../dtos';

@Controller('admin/team')
export class AdminTeamController {
  constructor(
    private readonly teamService: TeamService,
    private readonly teamSearchService: TeamSearchService

  ) {}

  @Post()
  async createTeam(@Body() payload : CreateTeamPayload) {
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
  async removeTeam(@Param('teamId') teamId: string) {
    const data = await this.teamService.removeTeam(teamId);
    return DataResponse.ok(data);
  }

  @Get('/:teamId/view')
  async getTeam(@Param('teamId') teamId: string) {
    const data = await this.teamService.findById(teamId);
    return DataResponse.ok(data);
  }

  @Get('/search')
  async searchTeams(@Query() req: TeamSearchRequest): Promise<DataResponse<PageableData<TeamDto>>> {
    const data = await this.teamSearchService.search(req);
    return DataResponse.ok(data);
  }

@Put('/:teamId')
  async updateTeam(@Param('teamId') teamId: string, @Body()payload : CreateTeamPayload) {
    const data = await this.teamService.updateTeam(teamId, payload);
    return DataResponse.ok(data);
  }
}
