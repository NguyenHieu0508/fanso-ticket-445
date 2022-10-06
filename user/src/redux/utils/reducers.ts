import { createReducers } from '@lib/redux';
import { merge } from 'lodash';

import { updateUtils } from './actions';

// TODO -
const initialState = {
  countries: [],
  phoneCodes: [],
  languages: [],
  bodyInfo: {
    heights: [],
    weights: [],
    bodyTypes: [],
    genders: [],
    sexualOrientations: [],
    ethnicities: [],
    hairs: [],
    eyes: [],
    butts: [],
    ages: []
  }
};

const utilsReducers = [
  {
    on: updateUtils,
    reducer(state: any, data: any) {
      return {
        ...data.payload
      };
    }
  }
];

export default merge({}, createReducers('utils', [utilsReducers], initialState));
