import { HttpException, Injectable } from '@nestjs/common';
import { Model } from 'mongoose';
import { EntityNotFoundException, PageableData } from 'src/kernel';
import { InjectModel } from '@nestjs/mongoose';
import { toObjectId } from 'src/kernel/helpers/string.helper';
import { HubPage } from 'src/modules/hub-page/schemas';
import { HubPageDto } from 'src/modules/hub-page/dtos';
import {
  HubPageCreatePayload,
  HubPageSearchRequest
} from '../payloads';

@Injectable()
export class AdminHubPageService {
  constructor(
    @InjectModel(HubPage.name) private hubPageModel: Model<HubPage>
  ) { }

  public async search(
    req: HubPageSearchRequest
  ): Promise<PageableData<HubPageDto>> {
    const query = {} as any;

    let sort = {
      createdAt: -1
    } as any;

    if (req.sort && req.sortBy) {
      sort = {
        [req.sortBy]: req.sort
      };
    }
    const [data, total] = await Promise.all([
      this.hubPageModel
        .find(query)
        .sort(sort)
        .lean()
        .limit(req.limit)
        .skip(req.offset),
      this.hubPageModel.countDocuments(query)
    ]);

    return {
      data,
      total
    };
  }

  public async create(payload: HubPageCreatePayload): Promise<HubPageDto> {
    const data = {
      ...payload,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    const existed = await this.hubPageModel.findOne({ slug: data.slug });
    if (existed) throw new HttpException('Slug already existed', 409);
    const hubPage = await this.hubPageModel.create(data);
    return hubPage;
  }

  public async findById(id): Promise<HubPageDto> {
    const hubPage = await this.hubPageModel.findById(id);
    if (!hubPage) throw new EntityNotFoundException();
    return hubPage;
  }

  public async update(id: string, payload: HubPageCreatePayload): Promise<any> {
    const hubPage = await this.hubPageModel.findById(id);
    if (!hubPage) throw new EntityNotFoundException();
    const data = {
      ...payload,
      updatedAt: new Date()
    };
    const newData = await this.hubPageModel.updateOne({ _id: hubPage._id }, data);
    return newData;
  }

  public async delete(id: string) {
    const hubPage = await this.hubPageModel.findById(toObjectId(id));
    if (!hubPage) throw new EntityNotFoundException();
    await this.hubPageModel.findByIdAndDelete(hubPage._id);
    return { success: true };
  }
}
