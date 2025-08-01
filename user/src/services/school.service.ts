import { APIRequest } from './api-request';

export class SchoolService extends APIRequest {
  findDistrictsByCode(code: string, headers?: { [key: string]: string; }) {
    return this.get(`/school/districts/${code}`, headers);
  }

  findHighSchoolsByleadId(leadId: string, headers?: { [key: string]: string; }) {
    return this.get(`/school/districts/high-schools/${leadId}`, headers);
  }
}

export const schoolService = new SchoolService();
