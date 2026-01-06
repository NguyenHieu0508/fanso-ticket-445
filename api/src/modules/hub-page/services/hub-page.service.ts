import { Injectable } from '@nestjs/common';
import { Model } from 'mongoose';
import { EntityNotFoundException } from 'src/kernel';
import { InjectModel } from '@nestjs/mongoose';
import { HubPage } from 'src/modules/hub-page/schemas';
import { HubPageDto } from 'src/modules/hub-page/dtos';

@Injectable()
export class HubPageService {
  constructor(
    @InjectModel(HubPage.name) private hubPageModel: Model<HubPage>
  ) { }

  public async finBySlug(slug: string): Promise<HubPageDto> {
    const hubPage = await this.hubPageModel.findOne({ slug });
    if (!hubPage) throw new EntityNotFoundException();
    return hubPage;
  }
}
