import {
  Controller,
  Injectable,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe,
  Get,
  Param,
  UseGuards
} from '@nestjs/common';
import { DataResponse } from 'src/kernel';
import { CurrentUser } from 'src/modules/auth';
import { LoadUser } from 'src/modules/auth/guards';
import { UserDto } from 'src/modules/user/dtos';
import { SchoolService } from '../services';

@Injectable()
@Controller('school')
export class SchoolController {
  constructor(
    private readonly schoolService: SchoolService
  ) {}

  @Get('/:slug')
  @UseGuards(LoadUser)
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getTeam(
    @Param('slug') slug: string,
    @CurrentUser() user: UserDto
  ) {
    const data = await this.schoolService.findBySlug(slug, user);
    return DataResponse.ok(data);
  }
}
