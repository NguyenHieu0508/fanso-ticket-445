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
import { TeamService } from '../services';

@Controller('team')
export class TeamController {
  constructor(private readonly teamService: TeamService) {}

  @Get('/:name')
  @UseGuards(LoadUser)
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getTeam(@Param('name') name: string) {
    const data = await this.teamService.findByName(name);
    return DataResponse.ok(data);
  }

// @Put(':teamId')
//   async updateTeam(@Param('teamId') teamId: string, @Body() updateTeamDto: Partial<Team>) {
//     return this.teamService.updateTeam(teamId, updateTeamDto);
//   }
}
