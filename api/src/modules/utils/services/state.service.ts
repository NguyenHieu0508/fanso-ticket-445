import { Injectable } from '@nestjs/common';
import { State } from 'country-state-city';

const states = require('countrycitystatejson');

@Injectable()
export class StateService {
  constructor() {}

  public getStatesByCountry(code: string) {
    const data = states.getStatesByShort(code);
    return data;
  }

  public checkIsState(countryCode: string, stateCode: string): boolean {
    const stateList = State.getStatesOfCountry(countryCode.toUpperCase());
    return stateList.some((state) => state.isoCode.toLowerCase() === stateCode.toLowerCase());
  }
}
