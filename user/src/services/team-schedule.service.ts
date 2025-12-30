import { APIRequest } from './api-request';

export class TeamScheduleService extends APIRequest {
  findByTeamId(id: string) {
    return this.get(`/schedule/team/${id}`);
  }

  updateSchedule(id: string, payload: any[]) {
    return this.put(`/schedule/team/${id}`, payload);
  }
}

export const teamScheduleService = new TeamScheduleService();
