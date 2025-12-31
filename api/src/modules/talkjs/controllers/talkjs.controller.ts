import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
  Request,
  Param
} from '@nestjs/common';
import { AuthGuard } from 'src/modules/auth/guards';
import { TalkjsService } from '../services/talkjs.service';

@Controller('chat')
export class TalkjsController {
  constructor(private readonly talkjsService: TalkjsService) { }

  /**
   * Generic chat initialization for Feed, Team, or Athlete
   */
  @Post('/init')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard)
  async init(
    @Request() req: any,
    @Body() body: { targetId: string; targetType: string }
  ) {
    return this.talkjsService.initChat({
      targetId: body.targetId,
      targetType: body.targetType,
      currentUserId: req.user._id
    });
  }

  /**
   * Initialize athlete chat - returns list of conversation contexts
   * (athlete + their teams) along with auth info
   */
  @Post('/athlete/:athleteId/init')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard)
  async initAthleteChat(
    @Request() req: any,
    @Param('athleteId') athleteId: string
  ) {
    return this.talkjsService.initAthleteChat({
      athleteId,
      currentUserId: req.user._id
    });
  }

  /**
   * Select a specific conversation context for athlete chat
   * Called after user picks from the context list
   */
  @Post('/athlete/conversation')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard)
  async initAthleteConversation(
    @Request() req: any,
    @Body() body: { targetId: string; targetType: string }
  ) {
    return this.talkjsService.initAthleteConversation({
      targetId: body.targetId,
      targetType: body.targetType,
      currentUserId: req.user._id
    });
  }

  /**
   * Initialize booster chat - returns list of team conversation contexts
   * (teams they have active subscriptions for)
   */
  @Post('/booster/init')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard)
  async initBoosterChat(@Request() req: any) {
    return this.talkjsService.initBoosterChat({
      currentUserId: req.user._id
    });
  }

  /**
   * Select a specific team conversation for booster chat
   * Called after user picks from the context list
   */
  @Post('/booster/conversation')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard)
  async initBoosterConversation(
    @Request() req: any,
    @Body() body: { teamId: string }
  ) {
    return this.talkjsService.initBoosterConversation({
      teamId: body.teamId,
      currentUserId: req.user._id
    });
  }
}
