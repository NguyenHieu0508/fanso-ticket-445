import { Injectable, Inject } from '@nestjs/common';
import { Model } from 'mongoose';
import { ChangeTokenLogModel } from '../models/change-token-log.model';
import { CHANGE_TOKEN_LOGS } from '../providers';
import { ChangeTokenLogSearchPayload } from '../payloads';

@Injectable()
export class ChangeTokenLogService {
  constructor(
    @Inject(CHANGE_TOKEN_LOGS)
    private readonly changeTokenLogModel: Model<ChangeTokenLogModel>
  ) { }

  public async getList(req: ChangeTokenLogSearchPayload):Promise<any> {
    const query = {
      source: req.source,
      sourceId: req.sourceId
    } as any;
    const [data] = await Promise.all([
      this.changeTokenLogModel
        .find(query)
        .lean()
        .sort('-createdAt')
        .limit(req.limit ? parseInt(req.limit as string, 10) : 10)
        .skip(parseInt(req.offset as string, 10))
    ]);
    return data;
  }

  public async detail({ sourceId, source, token }) {
    return this.changeTokenLogModel.create({
      source,
      sourceId,
      token,
      createdAt: new Date()
    });
  }
}
