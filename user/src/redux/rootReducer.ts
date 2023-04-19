import { merge } from 'lodash';
import { combineReducers } from 'redux';

import auth from './auth/reducers';
import cart from './cart/reducers';
import feed from './feed/reducers';
import message from './message/reducers';
import performer from './performer/reducers';
// load reducer here
import settings from './settings/reducers';
import conversation from './stream-chat/reducers';
import streaming from './streaming/reducers';
import subscription from './subscription/reducers';
import ui from './ui/reducers';
import user from './user/reducers';
import utils from './utils/reducers';

const reducers = merge(
  settings,
  ui,
  user,
  auth,
  performer,
  cart,
  message,
  feed,
  streaming,
  conversation,
  subscription,
  utils
);

export default combineReducers(reducers);
