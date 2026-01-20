/* eslint-disable no-nested-ternary */
import { createSagas } from '@lib/redux';
import { message } from 'antd';
import { flatten } from 'lodash';
import Router from 'next/router';
import { put } from 'redux-saga/effects';
import { ILogin, IPerformer, ITeam } from 'src/interfaces';
import {
  authService,
  cookieService,
  performerService,
  teamService,
  userService
} from 'src/services';
import { getPerformerLinkProps, getTeamLinkProps } from '@lib/common';
import { removeToken } from '@lib/firebase';
import { updateCurrentUser } from '../user/actions';
import {
  getCurrentUser, login, loginFail, loginSocial, loginSuccess, logout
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
        const currentPath = Router.asPath; // Get the current path

        const resp = (yield authService.login(payload)).data;
        // store token, update store and redirect to dashboard page
        yield authService.setToken(resp.token, payload?.remember);
        const userResp = yield userService.me();
        yield put(updateCurrentUser(userResp.data));
        yield put(loginSuccess());
        const team = teamId && ((yield teamService.findOne(teamId)).data as ITeam);
        const performer = performerId && ((yield performerService.findOne(performerId)).data as IPerformer);

        const { pathname, query, as } = getPerformerLinkProps(
          !userResp?.data?.isPerformer ? performer : userResp?.data
        );
        const { pathname: teamPathName, query: teamQuery, as: teamAs } = getTeamLinkProps(team);

        if (userResp?.data?.isPerformer) {
          // if (team) {
          //   return Router.push({
          //     pathname: `${teamPathName}/${team?.slug || team._id}`,
          //     query: teamQuery
          //   }, `${teamAs}/${team?.slug || team._id}`);
          // }
          const firstTeam = userResp?.data?.teams[0];
          // If log in as a Coach/Manager AND have only one team, then it should bring to the team page instead of profile
          if (
            userResp.data?.teams?.length === 1
            && firstTeam?.owners?.includes(userResp?.data?._id)
          ) {
            const {
              pathname: teamCoachingPathName,
              query: teamCoachingQuery,
              as: teamCoachingAs
            } = getTeamLinkProps(firstTeam);
            return Router.push(
              {
                pathname: `${teamCoachingPathName}/${firstTeam?.slug || firstTeam._id}`,
                query: teamCoachingQuery
              },
              `${teamCoachingAs}/${firstTeam?.slug || firstTeam._id}`
            );
          }
          const teamsStaff = userResp?.data?.teams?.filter((t: any) => t?.owners?.some((id: any) => id.toString() === userResp?.data?._id.toString()));
          const {
            pathname: teamCoachingPathName,
            query: teamCoachingQuery,
            as: teamCoachingAs
          } = getTeamLinkProps(teamsStaff[0]);
          userResp?.data?.educationType !== 'High School'
            && !userResp?.data?.verifiedDocument
            && !userResp?.data?.teams?.length
            && !userResp?.data?.verifiedDocument
            ? Router.push('/athlete/account?tab=verification')
            : !userResp.data.email || !userResp.data.username
              ? Router.push('/athlete/account')
              : teamsStaff.length
                ? Router.push(
                  {
                    pathname: `${teamCoachingPathName}/${teamsStaff[0]?.slug || teamsStaff[0]._id}`,
                    query: teamCoachingQuery
                  },
                  `${teamCoachingAs}/${teamsStaff[0]?.slug || teamsStaff[0]._id}`
                )
                : Router.push(
                  {
                    pathname,
                    query
                  },
                  as
                );
        }
        if (!userResp?.data?.isPerformer) {
          if (refPostId) {
            currentPath !== `/post/${refPostId}`
              && Router.push(
                {
                  pathname: `/post/${refPostId}`,
                  query: { id: refPostId }
                },
                `/post/${refPostId}`
              );
          } else {
            if (performer) {
              return Router.push(
                {
                  pathname,
                  query
                },
                as
              );
            }
            if (team) {
              return Router.push(
                {
                  pathname: `${teamPathName}/${team?.slug || team._id}`,
                  query: teamQuery
                },
                `${teamAs}/${team?.slug || team._id}`
              );
            }
            !performer
              && !team
              && Router.push(
                !userResp.data.email || !userResp.data.username ? '/booster/account' : '/home'
              );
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
        const { pathname, query, as } = getPerformerLinkProps(userResp?.data);

        if (!userResp?.data?.isPerformer) {
          Router.push(
            !userResp.data.email || !userResp.data.username ? '/booster/account' : '/home'
          );
        }
        if (userResp?.data?.isPerformer) {
          const firstTeam = userResp?.data?.teams[0];
          // If log in as a Coach/Manager AND have only one team, then it should bring to the team page instead of profile
          if (
            userResp.data?.teams?.length === 1
            && firstTeam?.owners?.includes(userResp?.data?._id)
          ) {
            const {
              pathname: teamCoachingPathName,
              query: teamCoachingQuery,
              as: teamCoachingAs
            } = getTeamLinkProps(firstTeam);
            return Router.push(
              {
                pathname: `${teamCoachingPathName}/${firstTeam?.slug || firstTeam._id}`,
                query: teamCoachingQuery
              },
              `${teamCoachingAs}/${firstTeam?.slug || firstTeam._id}`
            );
          }
          const teamsStaff = userResp?.data?.teams?.filter((t: any) => t?.owners?.some((id: any) => id.toString() === userResp?.data?._id.toString()));
          const {
            pathname: teamCoachingPathName,
            query: teamCoachingQuery,
            as: teamCoachingAs
          } = getTeamLinkProps(teamsStaff[0]);
          userResp?.data?.educationType !== 'High School'
            && !userResp?.data?.verifiedDocument
            && !userResp?.data?.teams?.length
            && !userResp?.data?.verifiedDocument
            ? Router.push('/athlete/account?tab=verification')
            : !userResp.data.email || !userResp.data.username
              ? Router.push('/athlete/account')
              : teamsStaff.length
                ? Router.push(
                  {
                    pathname: `${teamCoachingPathName}/${teamsStaff[0]?.slug || teamsStaff[0]._id}`,
                    query: teamCoachingQuery
                  },
                  `${teamCoachingAs}/${teamsStaff[0]?.slug || teamsStaff[0]._id}`
                )
                : Router.push(
                  {
                    pathname,
                    query
                  },
                  as
                );
          !userResp.data.email || !userResp.data.username
            ? Router.push('/athlete/account')
            : Router.push({ pathname, query }, as);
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
    on: logout,
    * worker() {
      yield authService.removeToken();
      Router.replace({
        pathname: '/auth/login',
        href: '/'
      });
      yield removeToken();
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
