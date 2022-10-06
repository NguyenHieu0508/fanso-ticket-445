import { createReducers } from '@lib/redux';
import { merge } from 'lodash';
import { IReduxAction } from 'src/interfaces';

import { accessPrivateRequest, addPrivateRequest, updateLiveStreamSettings } from './actions';

const initialState = {
  privateRequests: [],
  settings: {
    viewerURL: '',
    publisherURL: '',
    optionForBroadcast: 'hls',
    optionForGroup: 'hls',
    optionForPrivate: 'hls',
    secureOption: false,
    agoraEnable: false
  }
};

const reducers = [
  {
    on: addPrivateRequest,
    reducer(state: any, action: IReduxAction<any>) {
      return {
        ...state,
        privateRequests: [...state.privateRequests, action.payload]
      };
    }
  },
  {
    on: accessPrivateRequest,
    reducer(state: any, action: IReduxAction<string>) {
      return {
        ...state,
        privateRequests: state.privateRequests.filter((p) => p.conversationId !== action.payload)
      };
    }
  },
  {
    on: updateLiveStreamSettings,
    reducer(state: any, action: IReduxAction<any>) {
      return {
        ...state,
        settings: {
          ...state.settings,
          ...action.payload
        }
      };
    }
  }
];
export default merge({}, createReducers('streaming', [reducers], initialState));
