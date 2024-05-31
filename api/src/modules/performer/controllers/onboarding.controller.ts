import {
  HttpCode,
  HttpStatus,
  Controller,
  Get,
  Injectable,
  ValidationPipe,
  UsePipes
} from '@nestjs/common';
import { DataResponse } from 'src/kernel';
import { OnboardingService } from '../services/onboarding.service';

@Injectable()
@Controller('onboarding')
export class OnboardingController {
  constructor(private readonly onboardingService: OnboardingService) {}

  @Get('/teams')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async listTeams() {
    const { data } = await this.onboardingService.getListTeams();
    return DataResponse.ok(data);
  }

  @Get('/schools')
  @HttpCode(HttpStatus.OK)
  @UsePipes(new ValidationPipe({ transform: true, whitelist: true }))
  async listSchools() {
    const { data } = await this.onboardingService.getListSchools();
    return DataResponse.ok(data);
  }
}
