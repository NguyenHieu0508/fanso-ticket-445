import {
  HttpException, Inject, Injectable, NotFoundException
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { EntityNotFoundException, SearchRequest } from 'src/kernel';
import { isObjectId } from 'src/kernel/helpers/string.helper';
import { OtherSchoolDto } from 'src/modules/performer/dtos';
import {
  HighSchoolModel,
  OtherSchoolModel, PerformerModel, SchoolDistrictModel, SchoolModel
} from 'src/modules/performer/models';
import { OtherSchoolPayload } from 'src/modules/performer/payloads';
import {
  OTHER_SCHOOL_PROVIDER, PERFORMER_MODEL_PROVIDER, SCHOOL_DISTRICT_PROVIDER, SCHOOL_PROVIDER
} from 'src/modules/performer/providers';
import { addSpacesCamelCase } from 'src/modules/team/lib/string';
import { Team } from 'src/modules/team/schemas';

@Injectable()
export class SchoolService {
  constructor(
    @InjectModel(Team.name) private TeamModel: Model<Team>,
    @Inject(OTHER_SCHOOL_PROVIDER)
    private readonly otherSchoolModel: Model<OtherSchoolModel>,
    @Inject(SCHOOL_PROVIDER)
    private readonly schoolModel: Model<SchoolModel>,
    @Inject(PERFORMER_MODEL_PROVIDER)
    private readonly performerModel: Model<PerformerModel>,
    @Inject(SCHOOL_DISTRICT_PROVIDER)
    private readonly schoolDistrictModel: Model<SchoolDistrictModel>,
    @Inject('HIGH_SCHOOL_PROVIDER')
    private readonly highSchoolModel: Model<HighSchoolModel>
  ) { }

  public async search(req: SearchRequest) {
    const query = {} as any;
    if (req.q) query.displayName = { $regex: req.q };
    let sort = {} as any;
    if (req.sort && req.sortBy) {
      sort = {
        [req.sortBy]: req.sort
      };
    }

    const [data, total] = await Promise.all([
      this.otherSchoolModel
        .find(query)
        .lean()
        .sort(sort)
        .limit(req.limit)
        .skip(req.offset),
      this.otherSchoolModel.countDocuments(query)
    ]);

    const objectIds = data.map((d) => d.objectId);
    const [performers, teams] = await Promise.all([
      this.performerModel.find({ _id: objectIds }),
      this.TeamModel.find({ _id: objectIds })
    ]);

    const otherSchools = data.map((o) => new OtherSchoolDto(o));
    otherSchools.forEach((otherSchool: OtherSchoolDto) => {
      const performer = performers.find((s) => s._id.toString() === otherSchool.objectId.toString());
      const team = teams.find((s) => s._id.toString() === otherSchool.objectId.toString());
      // eslint-disable-next-line no-param-reassign
      otherSchool.objectInfo = performer || team;
    });
    return {
      data: otherSchools,
      total
    };
  }

  public async updateStatus(id: string, payload: OtherSchoolPayload) {
    const otherSchool = await this.otherSchoolModel.findById(id);
    if (!otherSchool) throw new EntityNotFoundException();
    await this.otherSchoolModel.updateOne({ _id: id }, { $set: { status: payload.status, updatedAt: new Date() } });
    return true;
  }

  async findBySlug(slug: string): Promise<any> {
    try {
      const query = !isObjectId(slug) ? {
        slug: slug.trim()
      } : { _id: slug };
      const school = await this.schoolModel.findOne(query).lean();
      if (!school) throw new NotFoundException('School not found');
    } catch (e) {
      throw new HttpException(e?.raw?.message || e?.response || e || 'Something went wrong, please recheck again!', 400);
    }
  }

  public async findDistrictsByCode(code: string): Promise<any> {
    try {
      const districts = await this.schoolDistrictModel.find({ state: code }).lean();
      return districts;
    } catch (e) {
      throw new HttpException(e?.raw?.message || e?.response || e || 'Something went wrong, please recheck again!', 400);
    }
  }

  public async findHighSchoolsByLeadId(leadId: string): Promise<any> {
    try {
      const highSchools = await this.highSchoolModel.find({ leadId }).lean();
      return highSchools;
    } catch (e) {
      throw new HttpException(e?.raw?.message || e?.response || e || 'Something went wrong, please recheck again!', 400);
    }
  }

  public async getCollegeById(collegeId: string): Promise<any> {
    /*
      - Can search by 3 fields: id, displayName, fullName
      - nameString is a string splitter (CamelCase), eg: AbileneChristian -> AbileneChristian
    */
    const nameString = addSpacesCamelCase(collegeId);
    const college = await this.schoolModel
      .findOne({ $or: [{ id: collegeId }, { displayName: nameString }, { fullName: nameString }] })
      .lean();
    return college;
  }

  public async deleteById(id: string): Promise<any> {
    try {
      const res = await this.otherSchoolModel.findByIdAndDelete(id);
      if (!res) throw new EntityNotFoundException();

      return { success: true };
    } catch (e) {
      throw new HttpException(e?.raw?.message || e?.response || e || 'Something went wrong, please recheck again!', 400);
    }
  }
}

