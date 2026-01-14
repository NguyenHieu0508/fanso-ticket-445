import {
  Controller,
  Injectable,
  UseGuards,
  Get,
  HttpCode,
  HttpStatus
} from '@nestjs/common';
import { AuthGuard } from 'src/modules/auth/guards';
import { DataResponse } from 'src/kernel';
import { CurrentUser, Roles } from 'src/modules/auth';
import { PerformerDto } from 'src/modules/performer/dtos';
import { SuggestedTopicSelectionService } from '../services';

@Injectable()
@Controller('suggested-topics')
export class SuggestedTopicController {
  constructor(
    private readonly selectionService: SuggestedTopicSelectionService
  ) { }

  @Get('/today')
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard)
  @Roles('performer')
  async getTodayTopic(@CurrentUser() user: PerformerDto) {
    // Check if user is a performer by checking if they have performer-specific properties
    if (!user || !user._id) {
      return DataResponse.ok(null);
    }

    const result = await this.selectionService.getTopicForAthlete(user);
    return DataResponse.ok(result);
  }
}
