import getConfig from 'next/config';
import { APIRequest } from './api-request';

const { publicRuntimeConfig } = getConfig();

export class TeamService extends APIRequest {
  uploadTeamLogo(file: File, payload: any, onProgress?: Function) {
    return this.upload(
      '/admin/team/logo/upload',
      [
        {
          fieldname: 'logo',
          file
        }
      ],
      {
        onProgress,
        customData: payload
      }
    );
  }

  createTeam(payload: any) {
    return this.post('/admin/team', payload);
  }

  getPosterUploadUrl(performerId: string) {
    return `${publicRuntimeConfig.API_ENDPOINT}/admin/team/${performerId}/poster/upload`;
  }

  getLogoUploadUrl(performerId: string) {
    return `${publicRuntimeConfig.API_ENDPOINT}/admin/team/${performerId}/logo/upload`;
  }

  uploadLogo(file: File, teamId: string) {
    return this.upload(`/admin/team/${teamId}/logo/upload`, [
      { file, fieldname: 'team-logo' }
    ]);
  }

  uploadPoster(file: File, teamId: string) {
    return this.upload(`/admin/team/${teamId}/poster/upload`, [
      { file, fieldname: 'team-poster' }
    ]);
  }

  searchTeams(query?: { [key: string]: any }) {
    return this.get(this.buildUrl('/admin/team/search', query));
  }

  searchTeamsEndpoint() {
    return '/admin/team/search';
  }

  findTeamById(id: string) {
    return this.get(`/admin/team/${id}/view`);
  }

  updateTeam(id: string, payload: any) {
    return this.put(`/admin/team/${id}`, payload);
  }

  deleteTeam(id: string) {
    return this.del(`/admin/team/${id}`);
  }
}

export const teamService = new TeamService();
