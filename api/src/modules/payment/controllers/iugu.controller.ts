import {
  Controller,
  Injectable,
  HttpCode,
  HttpStatus,
  UseGuards,
  Post,
  Body
} from '@nestjs/common';
import { RoleGuard } from 'src/modules/auth/guards';
import { DataResponse } from 'src/kernel';
import { CurrentUser, Roles } from 'src/modules/auth';
import { UserDto } from 'src/modules/user/dtos';
import { IuguService } from '../services';
import { AuthoriseCardPayload } from '../payloads/authorise-card.payload';

@Injectable()
@Controller('iugu')
export class IuguController {
  constructor(
    private readonly iuguService: IuguService
  ) {}

  @Post('/cards')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RoleGuard)
  @Roles('user')
  async authoriseCard(
    @CurrentUser() user: UserDto,
    @Body() payload: AuthoriseCardPayload
  ): Promise<DataResponse<any>> {
    const info = await this.iuguService.authoriseCard(user, payload);
    return DataResponse.ok(info);
  }
}
