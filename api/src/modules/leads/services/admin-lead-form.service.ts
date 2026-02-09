import { Injectable } from '@nestjs/common';
import { Model } from 'mongoose';
import { PageableData } from 'src/kernel';
import { InjectModel } from '@nestjs/mongoose';
import { LeadFormDto } from '../dtos';
import { LeadFormSearchRequest } from '../payloads';
import { LeadForm } from '../schemas';

@Injectable()
export class AdminLeadFormService {
  constructor(
    @InjectModel(LeadForm.name) private leadFormModel: Model<LeadForm>
  ) { }

  public async search(
    req: LeadFormSearchRequest
  ): Promise<PageableData<LeadFormDto>> {
    const query = {} as any;

    if (req.firstName) {
      query.firstName = { $regex: new RegExp(req.firstName, 'i') };
    }
    if (req.lastName) {
      query.lastName = { $regex: new RegExp(req.lastName, 'i') };
    }
    if (req.email) {
      query.email = { $regex: new RegExp(req.email, 'i') };
    }
    if (req.school) {
      query.school = { $regex: new RegExp(req.school, 'i') };
    }

    let sort = {
      createdAt: -1
    } as any;

    if (req.sort && req.sortBy) {
      sort = {
        [req.sortBy]: req.sort
      };
    }
    const [data, total] = await Promise.all([
      this.leadFormModel
        .find(query)
        .sort(sort)
        .lean()
        .limit(req.limit)
        .skip(req.offset),
      this.leadFormModel.countDocuments(query)
    ]);

    return {
      data: data.map((d) => new LeadFormDto(d)),
      total
    };
  }
}
