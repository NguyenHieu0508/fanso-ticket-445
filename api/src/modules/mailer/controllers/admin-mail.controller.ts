import {
  Controller,
  Injectable,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe,
  UseGuards,
  Get,
  Query
} from '@nestjs/common';
import { DataResponse } from 'src/kernel';
import { Roles } from 'src/modules/auth/decorators';
import { AdminEmailSentService } from '../services';
import { RoleGuard } from '../../auth/guards';

@Injectable()
@Controller('admin/mailer')
export class AdminMailerController {
  constructor(private readonly adminEmailSentService: AdminEmailSentService) { }

  @Get('/')
  @HttpCode(HttpStatus.OK)
  @Roles('admin', 'sub-admin')
  @UseGuards(RoleGuard)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async search(
    @Query() query: any
  ): Promise<DataResponse<any>> {
    const data = await this.adminEmailSentService.search(query);
    return DataResponse.ok(data);
  }
}
