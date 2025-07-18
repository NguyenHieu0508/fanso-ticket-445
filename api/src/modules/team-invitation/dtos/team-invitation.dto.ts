import { Types } from 'mongoose';
import { pick } from 'lodash';

export class TeamInvitationDto {
  _id: Types.ObjectId;

  code: string;

  creatorId: Types.ObjectId;

  name: string;

  slug: string;

  message: string;

  schoolName: string;

  schoolCity: string;

  schoolDistrict: string;

  schoolState: string;

  schoolCountry: string;

  educationType: string;

  education: any;

  sport: any;

  otherSchoolName: string;

  college: any;

  status: string;

  createdAt: Date;

  updatedAt: Date;

  constructor(data: any) {
    data
      && Object.assign(
        this,
        pick(data, [
          '_id',
          'code',
          'creatorId',
          'name',
          'slug',
          'message',
          'schoolName',
          'schoolCity',
          'schoolDistrict',
          'schoolState',
          'schoolCountry',
          'educationType',
          'education',
          'sport',
          'otherSchoolName',
          'college',
          'status',
          'createdAt',
          'updatedAt'
        ])
      );
  }

  toResponse(includePrivateInfo = false): any {
    const publicInfo = {
      _id: this._id,
      code: this.code,
      creatorId: this.creatorId,
      name: this.name,
      slug: this.slug,
      message: this.message,
      schoolName: this.schoolName,
      schoolCity: this.schoolCity,
      schoolState: this.schoolState,
      schoolCountry: this.schoolCountry,
      schoolDistrict: this.schoolDistrict,
      educationType: this.educationType,
      education: this.education,
      sport: this.sport,
      otherSchoolName: this.otherSchoolName,
      college: this.college,
      status: this.status,
      createdAt: this.createdAt,
      updatedAt: this.updatedAt
    };

    const privateInfo = {}; // Add any private fields if needed
    if (!includePrivateInfo) {
      return publicInfo;
    }

    return {
      ...publicInfo,
      ...privateInfo
    };
  }
}
