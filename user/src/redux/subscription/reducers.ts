import { merge } from 'lodash';
import { createReducers } from '@lib/redux';
import { IReduxAction } from 'src/interfaces';
import { showSubscribePerformerModal, hideSubscribePerformerModal } from './actions';

const initialState = {
  showModal: false,
  performer: null,
  subscriptionType: 'monthy'
};

const reducers = [
  {
    on: showSubscribePerformerModal,
    reducer(state: any, action: IReduxAction<any>) {
      const { performer, subscriptionType } = action.payload;
      return {
        showModal: true,
        performer,
        subscriptionType
      };
    }
  },
  {
    on: hideSubscribePerformerModal,
    reducer() {
      return {
        showModal: false,
        performerId: null,
        subscriptionType: 'monthly'
      };
    }
  }
];
export default merge({}, createReducers('subscription', [reducers], initialState));
