import { authService } from '@services/auth.service';
import { userService } from '@services/user.service';
import { message } from 'antd';
import Router from 'next/router';
import { NextPageContext } from 'next/types';
import * as pathToRegexp from 'path-to-regexp';

const cloneDeep = require('lodash/cloneDeep');

/**
 * Convert an array to a tree-structured array.
 * @param   {array}     array     The Array need to Converted.
 * @param   {string}    id        The alias of the unique ID of the object in the array.
 * @param   {string}    parentId       The alias of the parent ID of the object in the array.
 * @param   {string}    children  The alias of children of the object in the array.
 * @return  {array}    Return a tree-structured array.
 */
export function arrayToTree(
  array,
  id = 'id',
  parentId = 'pid',
  children = 'children'
) {
  const result = [];
  const hash = {};
  const data = cloneDeep(array);

  data.forEach((item, index) => {
    hash[data[index][id]] = data[index];
  });

  data.forEach((item) => {
    const hashParent = hash[item[parentId]];
    if (hashParent) {
      !hashParent[children] && (hashParent[children] = []);
      hashParent[children].push(item);
    } else {
      result.push(item);
    }
  });
  return result;
}

/**
 * Whether the path matches the regexp if the language prefix is ignored, https://github.com/pillarjs/path-to-regexp.
 * @param   {string|regexp|array}     regexp     Specify a string, array of strings, or a regular expression.
 * @param   {string}                  pathname   Specify the pathname to match.
 * @return  {array|null}              Return the result of the match or null.
 */
export function pathMatchRegexp(regexp, pathname) {
  return pathToRegexp.pathToRegexp(regexp).exec(pathname);
}

/**
 * In an array of objects, specify an object that traverses the objects whose parent ID matches.
 * @param   {array}     array     The Array need to Converted.
 * @param   {string}    current   Specify the object that needs to be queried.
 * @param   {string}    parentId  The alias of the parent ID of the object in the array.
 * @param   {string}    id        The alias of the unique ID of the object in the array.
 * @return  {array}    Return a key array.
 */
export function queryAncestors(array, current, parentId, id = 'id') {
  const result = [current];
  const hashMap = new Map();
  array.forEach((item) => hashMap.set(item[id], item));

  const getPath = (pr) => {
    const currentParentId = hashMap.get(pr[id])[parentId];
    if (currentParentId) {
      result.push(hashMap.get(currentParentId));
      getPath(hashMap.get(currentParentId));
    }
  };

  getPath(current);
  return result;
}

export function getResponseError(data: any) {
  if (!data) {
    return '';
  }

  if (Array.isArray(data.message)) {
    const item = data.message[0];
    if (!item.constraints) {
      return data.error || 'Bad request!';
    }
    return Object.values(item.constraints)[0];
  }

  // TODO - parse for langauge or others
  return typeof data.message === 'string' ? data.message : 'Bad request!';
}

export function redirect404(ctx = null) {
  if (typeof window !== 'undefined') {
    Router.push('/404');
    return {};
  }

  if (!ctx) return {};

  ctx.res.writeHead && ctx.res.writeHead(302, { Location: '/404' });
  ctx.res.end && ctx.res.end();
  // getInitialProps should not return undefined
  return {};
}

export function redirectLogin(ctx: NextPageContext) {
  if (typeof window !== 'undefined') {
    authService.removeToken();
    Router.push('/auth/login');
    return;
  }
  // fix for production build
  ctx.res.setHeader && ctx.res.setHeader(
    'Set-Cookie', ['token=deleted; Max-Age=0']
  );
  ctx.res.writeHead && ctx.res.writeHead(302, { Location: '/auth/login' });
  ctx.res.end && ctx.res.end();
}

export function redirectTo(pathname, ctx = null) {
  if (typeof window !== 'undefined') {
    authService.removeToken();
    window.location.href = pathname;
    return;
  }

  ctx.res.writeHead && ctx.res.writeHead(302, { Location: pathname });
  ctx.res.end && ctx.res.end();
}

export function getImageBase64(img, callback) {
  const reader = new FileReader();
  reader.addEventListener('load', () => callback(reader.result));
  reader.readAsDataURL(img);
}

export async function showError(e, text = 'Something went wrong, please try again later') {
  const error = await e;
  message.error(error?.message || text);
}

export async function handleLoggedInRedirect(ctx) {
  try {
    if (typeof window === 'undefined' && ctx.req.cookies.token) {
      const user = await userService.me({
        Authorization: ctx.req.cookies.token
      });
      if (user.data.isPerformer) redirectTo(`/${user.data.username}`, ctx);
      else redirectTo('/home', ctx);
    } else if (authService.getToken()) {
      const user = await userService.me();
      if (user.data.isPerformer) redirectTo(`/${user.data.username}`, ctx);
      else redirectTo('/home', ctx);
    }
  } catch {
    if (typeof window === 'undefined') {
      // fix for production build
      ctx.res.setHeader && ctx.res.setHeader(
        'Set-Cookie', ['token=deleted; Max-Age=0']
      );
      ctx.res.setHeader && ctx.res.setHeader(
        'Set-Cookie', ['role=deleted; Max-Age=0']
      );
      ctx.res.end && ctx.res.end();
    }
  }
}
