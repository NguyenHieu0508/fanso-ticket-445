import {
  Controller,
  Injectable,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe,
  UseGuards,
  Post,
  Body
} from '@nestjs/common';
import { ThrottlerGuard, Throttle } from '@nestjs/throttler';
import { DataResponse } from 'src/kernel';
import { LeadFormCreatePayload } from '../payloads';
import { LeadFormDto } from '../dtos';
import { LeadFormService } from '../services';

@Injectable()
@Controller('lead-form')
export class LeadFormController {
  constructor(
    private readonly leadFormService: LeadFormService
  ) { }

  @Post()
  @HttpCode(HttpStatus.OK)
  @UseGuards(ThrottlerGuard)
  @Throttle({ default: { limit: 5, ttl: 60000 } })
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async create(
    @Body() payload: LeadFormCreatePayload
  ): Promise<DataResponse<LeadFormDto>> {
    const data = await this.leadFormService.create(payload);
    return DataResponse.ok(data);
  }
}
