import { Injectable } from '@nestjs/common';
import { TEAMS, SCHOOLS } from 'src/modules/utils/constants';

@Injectable()
export class OnboardingService {
  public async getListTeams(req : any) {
    let teams = TEAMS;
    if (req.type) {
      teams = TEAMS.filter((s) => s.gender === req.type);
    }
    return teams;
  }

  public async getListSchools(req : any) {
    let schools = SCHOOLS;
    if (req.type) {
      schools = SCHOOLS.filter((s) => s.Level === decodeURI(req.type));
    }
    return schools;
  }
}
