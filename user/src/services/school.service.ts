import { APIRequest } from './api-request';

export class SchoolService extends APIRequest {
  findDistrictsByCode(code: string, headers?: { [key: string]: string; }) {
    return this.get(`/school/districts/${code}`, headers);
  }

  findHighSchoolsByLeadId(leadId: string, headers?: { [key: string]: string; }) {
    return this.get(`/school/districts/high-schools/${leadId}`, headers);
  }

  getCollegeById(id: string) {
    return this.get(`/school/college/${id}`);
  }
}

export const schoolService = new SchoolService();
