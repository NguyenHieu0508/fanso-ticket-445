import { ICountry, ILangguges, IPhoneCodes } from 'src/interfaces';
import { APIRequest, IResponse } from './api-request';

export class UtilsService extends APIRequest {
  countriesList(): Promise<IResponse<ICountry>> {
    return this.get('/countries/list');
  }

  async statesList(countryCode: string) {
    return this.get(`/states/${countryCode}`);
  }

  languagesList(): Promise<IResponse<ILangguges>> {
    return this.get('/languages/list');
  }

  phoneCodesList(): Promise<IResponse<IPhoneCodes>> {
    return this.get('/phone-codes/list');
  }

  statistics(): Promise<IResponse<any>> {
    return this.get('/admin/statistics');
  }

  bodyInfo() {
    return this.get('/user-additional');
  }

  async getUSCitiesByState(state: string) {
    return this.get(`/cities/US/${state}`);
  }
}

export const utilsService = new UtilsService();
