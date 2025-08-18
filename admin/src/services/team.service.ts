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

  getPosterUploadUrl(teamId: string) {
    return `${publicRuntimeConfig.API_ENDPOINT}/admin/team/${teamId}/poster/upload`;
  }

  getLogoUploadUrl(teamId: string) {
    return `${publicRuntimeConfig.API_ENDPOINT}/admin/team/${teamId}/logo/upload`;
  }

  getBannerUploadUrl(teamId: string) {
    return `${publicRuntimeConfig.API_ENDPOINT}/admin/team/${teamId}/support-banner/upload`;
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

  uploadBanner(file: File, teamId: string) {
    return this.upload(`/admin/team/${teamId}/support-banner/upload`, [
      { file, fieldname: 'team-banner-support' }
    ]);
  }

  searchTeams(query?: { [key: string]: any; }) {
    return this.get(this.buildUrl('/admin/team/search', query));
  }

  searchTeamsEndpoint() {
    return '/admin/team/search';
  }

  findTeamById(id: string, headers?: { [key: string]: string; }) {
    return this.get(`/admin/team/${id}/view`, headers);
  }

  updateTeam(id: string, payload: any) {
    return this.put(`/admin/team/${id}`, payload);
  }

  deleteTeam(id: string) {
    return this.del(`/admin/team/${id}`);
  }

  searchPendingInvitationsEndPoint(id: string) {
    return `/admin/team/pending-invitations/${id}`;
  }

  handleJoinTeam(teamId: string, performerId: string, payload: any) {
    return this.put(`/admin/team/${teamId}/performer/${performerId}`, payload);
  }
}

export const teamService = new TeamService();
