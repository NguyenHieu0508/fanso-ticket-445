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

  static usCitiesCacheByState: Record<string, USCities[]> = {};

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
    const newCache: Record<string, USCities[]> = {};

    resp.forEach((city) => {
      if (!newCache[city.state_id]) {
        newCache[city.state_id] = [];
      }
      newCache[city.state_id].push(city);
    });

    CityService.usCitiesCacheByState = newCache;
    CityService.usCitiesCache = resp;
  }

  public async getUSCitiesByState(state: string) {
    if (!CityService.usCitiesCache.length) {
      await this.syncUSCitiesCache();
    }
    const result = CityService.usCitiesCacheByState[state] || [];
    return result;
  }
}
