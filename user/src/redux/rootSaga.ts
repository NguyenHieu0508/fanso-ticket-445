import { all, spawn } from 'redux-saga/effects';

import authSagas from './auth/sagas';
import feedSagas from './feed/sagas';
import messageSagas from './message/sagas';
import performerSagas from './performer/sagas';
import streamChatSagas from './stream-chat/sagas';
import userSagas from './user/sagas';

function* rootSaga() {
  yield all(
    [
      ...authSagas,
      ...userSagas,
      ...performerSagas,
      ...messageSagas,
      ...feedSagas,
      ...streamChatSagas
    ].map(spawn)
  );
}

export default rootSaga;
