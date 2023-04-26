import { Injectable } from '@nestjs/common';
import { AxiosResponse } from 'axios';
import { COUNTRIES } from '../constants';
import { HttpService } from '@nestjs/axios';
@Injectable()
export class CountryService {
  constructor(private httpService: HttpService) {}

  private countryList;

  public getList() {
    if (this.countryList) {
      return this.countryList;
    }

    this.countryList = COUNTRIES.map((c) => ({
      name: c.name,
      code: c.code,
      flag: c.flag
    }));
    return this.countryList;
  }

  public async findCountryByIP(ip: string): Promise<AxiosResponse<any>> {
    try {
      const response = await this.httpService
        .get(`http://ip-api.com/json/${ip}`)
        .toPromise();
      return response.data;
    } catch (e) {
      // const error = e.then(resp => resp);;
      return null;
    }
  }
}
