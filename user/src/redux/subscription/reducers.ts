import { createReducers } from '@lib/redux';
import { merge } from 'lodash';
import { IReduxAction } from 'src/interfaces';

import { setSubscription } from './actions';

const initialState = {
  showModal: false,
  showOrderModal: false,
  performer: {},
  subscriptionType: 'monthly',
  postId: null
};

const reducers = [
  {
    on: setSubscription,
    reducer(state: any, action: IReduxAction<any>) {
      return {
        ...state,
        ...action.payload
      };
    }
  }
];
export default merge({}, createReducers('subscription', [reducers], initialState));
