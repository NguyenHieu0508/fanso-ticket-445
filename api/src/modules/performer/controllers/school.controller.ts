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
import { LoadUser } from 'src/modules/auth/guards';
import { SchoolService } from '../services';

@Injectable()
@Controller('school')
export class SchoolController {
  constructor(
    private readonly schoolService: SchoolService
  ) { }

  @Get('/:slug')
  @UseGuards(LoadUser)
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async getTeam(
    @Param('slug') slug: string
  ) {
    const data = await this.schoolService.findBySlug(slug);
    return DataResponse.ok(data);
  }

  @Get('/districts/:code')
  @UseGuards(LoadUser)
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async findDistrictByCode(
    @Param('code') code: string
  ) {
    const data = await this.schoolService.findDistrictsByCode(code);
    return DataResponse.ok(data);
  }

  @Get('/districts/high-schools/:leadId')
  @UseGuards(LoadUser)
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async findSchoolsByleadId(
    @Param('leadId') leadId: string
  ) {
    const data = await this.schoolService.findHighSchoolsByLeadId(leadId);
    return DataResponse.ok(data);
  }

  @Get('/college/:collegeId')
  @HttpCode(HttpStatus.OK)
  async getCollegeByCollegeId(
    @Param('collegeId') collegeId: string
  ) {
    const data = await this.schoolService.getCollegeById(collegeId);
    return DataResponse.ok(data);
  }
}
