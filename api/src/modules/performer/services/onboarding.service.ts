import { Injectable } from '@nestjs/common';
import { TEAMS, SCHOOLS } from 'src/modules/utils/constants';

@Injectable()
export class OnboardingService {
  public async getListTeams() {
    const teams = TEAMS;
    return teams;
  }

  public getListSchools() {
    const schools = SCHOOLS;
    return schools;
  }
}
