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
  Res,
  Query,
  Param
} from '@nestjs/common';
import { Response } from 'express';
import { AuthGuard, LoadUser, RoleGuard } from 'src/modules/auth/guards';
import { DataResponse } from 'src/kernel';
import { CurrentUser, Roles } from 'src/modules/auth';
import { UserDto } from 'src/modules/user/dtos';
import { BoosterGroupService } from '../services';
import { AddBoosterGroupPayload, BoosterResponseJoinPayload } from '../payloads';

@Controller('booster-group')
export class BoosterGroupController {
  constructor(
    private readonly boosterGroupService: BoosterGroupService
  ) { }

  @Get('/performer/view')
  @UseGuards(LoadUser)
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async findByPerformer(
    @CurrentUser() user: UserDto
  ) {
    const data = await this.boosterGroupService.findBySourceId(user._id);
    return DataResponse.ok(data);
  }

  @Post('/performer/add-more')
  @HttpCode(HttpStatus.OK)
  @Roles('performer')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async addBoosters(
    @CurrentUser() user: UserDto,
    @Body() payload: AddBoosterGroupPayload
  ) {
    const data = await this.boosterGroupService.addBoosters(user._id, payload);
    return DataResponse.ok(data);
  }

  @Post('/join-dm/response')
  @HttpCode(HttpStatus.OK)
  @Roles('user')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async dmJoinResponse(
    @Body() payload: BoosterResponseJoinPayload
  ) {
    const data = await this.boosterGroupService.dmJoinResponse(payload);
    return DataResponse.ok(data);
  }

  @Get('/join-email/success')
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
    const responseUrl = await this.boosterGroupService.joinEmailSuccess(inviteCode);
    if (responseUrl) {
      return res.redirect(responseUrl);
    }
    return res.redirect(`${process.env.USER_URL}`);
  }

  @Get('/visited/:username')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard)
  async visitedProfilePage(
    @CurrentUser() user: UserDto,
    @Param('username') performerUserName: string
  ) {
    const data = await this.boosterGroupService.userVisitedProfilePage(user, performerUserName);
    return DataResponse.ok(data);
  }
}
