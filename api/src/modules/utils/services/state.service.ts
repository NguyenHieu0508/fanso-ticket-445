import { Injectable } from '@nestjs/common';

const states = require('countrycitystatejson');

@Injectable()
export class StateService {
  constructor() {}

  public getStatesByCountry(code: string) {
    const data = states.getStatesByShort(code);
    return data;
  }

  public checkIsState(code: string, state : string) {
    const data = states.getStatesByShort(code);
    return data.some((st) => st.name.toLowerCase() === state.toLowerCase());
  }
}
