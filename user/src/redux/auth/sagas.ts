import { createSagas } from '@lib/redux';
import { message } from 'antd';
import { flatten } from 'lodash';
import Router, { useRouter } from 'next/router';
import { put } from 'redux-saga/effects';
import {
  ILogin,
  IPerformer,
  ITeam
} from 'src/interfaces';
import {
  authService, cookieService, performerService, teamService, userService
} from 'src/services';

import { updateCurrentUser } from '../user/actions';
import {
  getCurrentUser,
  login,
  loginFail,
  loginSocial,
  loginSuccess,
  logout
} from './actions';

const authSagas = [
  {
    on: login,
    * worker(data: any) {
      try {
        const payload = data.payload as ILogin;
        // booster register to can view a post
        const refPostId = cookieService.getCookie('refPostId');
        const performerId = cookieService.getCookie('performerSupport');
        const teamId = cookieService.getCookie('teamId');
        const skipStripe = cookieService.getCookie('skipStripe');

        const currentPath = Router.asPath; // Get the current path

        const resp = (yield authService.login(payload)).data;
        // store token, update store and redirect to dashboard page
        yield authService.setToken(resp.token, payload?.remember);
        const userResp = yield userService.me();
        yield put(updateCurrentUser(userResp.data));
        yield put(loginSuccess());
        const team = teamId && (yield teamService.findOne(teamId)).data as ITeam;
        cookieService.removeCookie('teamId');

        if (userResp?.data?.isPerformer) {
          if (team) {
            const teamPathName = userResp.data?._id?.toString() === team?.creatorId.toString() ? '/team/manager/[teamId]' : '/team/[teamId]';
            const teamQuery = userResp.data?._id?.toString() === team?.creatorId.toString() ? `/team/manager/${team?.slug || team._id}` : `/team/${team?.slug || team._id}`;
            if (skipStripe) {
              return Router.push(`/team/skip-stripe?id=${team._id}`);
            }
            return Router.push({
              pathname: teamPathName,
              query: { teamId: team?.slug || team._id }
            }, teamQuery);
          }
          // eslint-disable-next-line no-nested-ternary
          !userResp?.data?.verifiedDocument
            ? Router.push('/athlete/account?tab=verification')
            : (!userResp.data.email || !userResp.data.username)
              ? Router.push('/athlete/account')
              : Router.push({
                pathname: '/[profileId]',
                query: { profileId: userResp.data.username || userResp.data._id }
              }, `/${userResp.data.username || userResp.data._id}`);
        }
        if (!userResp?.data?.isPerformer) {
          const performer = performerId && (yield performerService.findOne(performerId)).data as IPerformer;
          if (refPostId) {
            currentPath !== `/post/${refPostId}` && Router.push({
              pathname: `/post/${refPostId}`,
              query: { id: refPostId }
            }, `/post/${refPostId}`);
          } else {
            if (performer) {
              return Router.push({
                pathname: '/[profileId]',
                query: { profileId: performer.username || performer._id }
              }, `/${performer.username || performer._id}`);
            }
            if (team) {
              const teamPathName = userResp.data?._id?.toString() === team?.creatorId.toString() ? '/team/manager/[teamId]' : '/team/[teamId]';
              const teamQuery = userResp.data?._id?.toString() === team?.creatorId.toString() ? `/team/manager/${team?.slug || team._id}` : `/team/${team?.slug || team._id}`;
              if (skipStripe) {
                return Router.push(`/team/skip-stripe?id=${team._id}`);
              }
              return Router.push({
                pathname: teamPathName,
                query: { teamId: team?.slug || team._id }
              }, teamQuery);
            }
            (!performer && !team) && Router.push((!userResp.data.email || !userResp.data.username) ? '/booster/account' : '/home');
          }
        }
      } catch (e) {
        const error = yield Promise.resolve(e);
        message.error(error?.message || 'Incorrect credentials!');
        yield put(loginFail(error));
      }
      return true;
    }
  },
  {
    on: loginSocial,
    * worker(data: any) {
      try {
        const payload = data.payload as any;
        const { token } = payload;
        yield authService.setToken(token);
        const userResp = yield userService.me();
        yield put(updateCurrentUser(userResp.data));
        yield put(loginSuccess());
        if (!userResp?.data?.isPerformer) {
          Router.push((!userResp.data.email || !userResp.data.username) ? '/booster/account' : '/home');
        }
        if (userResp?.data?.isPerformer) {
          (!userResp.data.email || !userResp.data.username) ? Router.push('/athlete/account') : Router.push({ pathname: '/[profileId]', query: { profileId: userResp.data.username || userResp.data._id } }, `/${userResp.data.username || userResp.data._id}`);
        }
      } catch (e) {
        const error = yield Promise.resolve(e);
        message.error(error?.message || 'Incorrect credentials!');
        yield put(loginFail(error));
      }
    }
  },
  {
    on: logout,
    * worker() {
      yield authService.removeToken();
      Router.replace({
        pathname: '/auth/login',
        href: '/'
      });
    }
  },
  {
    on: getCurrentUser,
    * worker() {
      try {
        const userResp = yield userService.me();
        yield put(updateCurrentUser(userResp.data));
      } catch (e) {
        const error = yield Promise.resolve(e);
        // eslint-disable-next-line no-console
        console.log(error);
      }
    }
  }
];

export default flatten([createSagas(authSagas)]);
