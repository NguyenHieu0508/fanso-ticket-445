import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { USCities } from 'src/modules/utils/schemas';

const cities = require('countrycitystatejson');

@Injectable()
export class CityService {
  constructor(
    @InjectModel(USCities.name) private usCitesModel: Model<USCities>
  ) { }

  static usCitiesCache = [];

  onModuleInit() {
    this.syncUSCitiesCache();
  }

  public getCitiesInState(countryCode: string, state: string) {
    const data = cities.getCities(countryCode, state);
    return data;
  }

  private async syncUSCitiesCache() {
    const resp = await this.usCitesModel.find()
      .sort({ population_proper: -1 })
      .lean();
    CityService.usCitiesCache = resp;
  }

  public async getUSCitiesByState(state: string) {
    if (CityService.usCitiesCache.length) {
      return CityService.usCitiesCache.filter((c) => c?.state_id === state) || [];
    }
    const resp = await this.usCitesModel.find()
      .sort({ population_proper: -1 })
      .lean();
    CityService.usCitiesCache = resp;
    return resp.filter((c) => c?.state_id === state) || [];
  }
}
