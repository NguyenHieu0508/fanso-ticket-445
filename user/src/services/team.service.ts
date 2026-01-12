import getConfig from 'next/config';
import { APIRequest } from './api-request';

const { publicRuntimeConfig } = getConfig();

export class TeamService extends APIRequest {
  uploadTeamLogo(file: File, payload: any, onProgress?: Function) {
    return this.upload(
      '/team/logo/upload',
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
    return this.post('/team', payload);
  }

  update(payload: any, id: string) {
    return this.put(`/team/${id}`, payload);
  }

  getPosterUploadUrl(performerId: string) {
    return `${publicRuntimeConfig.API_ENDPOINT}/team/${performerId}/poster/upload`;
  }

  getLogoUploadUrl(performerId: string) {
    return `${publicRuntimeConfig.API_ENDPOINT}/team/${performerId}/logo/upload`;
  }

  getBannerUploadUrl(teamId: string) {
    return `${publicRuntimeConfig.API_ENDPOINT}/team/${teamId}/support-banner/upload`;
  }

  uploadLogo(file: File, teamId: string) {
    return this.upload(`/team/${teamId}/logo/upload`, [
      { file, fieldname: 'team-logo' }
    ]);
  }

  uploadPoster(file: File, teamId: string) {
    return this.upload(`/team/${teamId}/poster/upload`, [
      { file, fieldname: 'team-poster' }
    ]);
  }

  uploadBanner(file: File, teamId: string) {
    return this.upload(`/team/${teamId}/support-banner/upload`, [
      { file, fieldname: 'team-banner-support' }
    ]);
  }

  searchTeams(query?: { [key: string]: any; }) {
    return this.get(this.buildUrl('/team/search', query));
  }

  searchTeamsUrl() {
    return '/team/user/search';
  }

  findTeamById(id: string) {
    return this.get(`/team/${id}/view`);
  }

  findOne(id: string, headers?: { [key: string]: string; }) {
    return this.get(`/team/${id}`, headers);
  }

  updateTeam(id: string, payload: any) {
    return this.put(`/team/${id}`, payload);
  }

  deleteTeam(id: string) {
    return this.del(`/team/${id}`);
  }

  getBalances(id: string) {
    return this.get(`/team/${id}/balances`);
  }

  addRoster(id: string, payload: any) {
    return this.post(`/team/${id}/add-rosters`, payload);
  }

  addStaff(id: string, payload: any) {
    return this.post(`/team/${id}/add-staffs`, payload);
  }

  successJoinTeam(id: string, inviteCode: string) {
    return this.post(`/team/${id}/join-success`, inviteCode);
  }

  responseJoinTeamInvitation(payload: any) {
    return this.post('/team/accept-join-dm/response', payload);
  }

  createTeamInvitation(payload: any) {
    return this.post('/team-invitation', payload);
  }

  toggleModerationBehaviorStatus(id: string) {
    return this.post(`/team/${id}/toggle-moderation-status`);
  }

  findTeamInvitation(code: string) {
    return this.get(`/team-invitation/${code}/view`);
  }

  uploadCoverForMember(performerId: string) {
    const endpoint = this.getBaseApiEndpoint();
    return new URL(`/team/member/${performerId}/cover/upload`, endpoint).href;
  }

  uploadAvatarForMember(performerId: string) {
    const endpoint = this.getBaseApiEndpoint();
    return new URL(`/team/member/${performerId}/avatar/upload`, endpoint).href;
  }

  uploadInvitationLogo(file: File) {
    return this.upload('/team-invitation/logo/upload', [
      { file, fieldname: 'team-logo' }
    ]);
  }

  uploadInvitationPoster(file: File) {
    return this.upload('/team-invitation/poster/upload', [
      { file, fieldname: 'team-poster' }
    ]);
  }

  getModerationTeamFeeds(id: string, query?: { [key: string]: any; }) {
    return this.get(
      this.buildUrl(`/team/feed/moderation/${id}`, query)
    );
  }

  deleteRoster(teamId: string, rosterId: string) {
    return this.put(`/team/${teamId}/member/${rosterId}`);
  }

  handlePinFeed(teamId: string, feedId: string) {
    return this.put(`/team/${teamId}/pin-feed/${feedId}`);
  }

  resendInviteRoster(teamId: string, rosterId: string) {
    return this.post(`/team/${teamId}/resend-invitation/${rosterId}`);
  }

  findTeamsByHighSchoolName(schoolName: string) {
    return this.get(`/team/hs/${schoolName}`);
  }

  findTeamsByCollegeId(collegeId: string) {
    return this.get(`/team/college/${collegeId}`);
  }
}

export const teamService = new TeamService();
