import { authService } from '@services/auth.service';
import { userService } from '@services/user.service';
import { message } from 'antd';
import Router from 'next/router';
import { NextPageContext } from 'next/types';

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

export function getThumbnail(item, defaultThumb = '/leaf.jpg') {
  const images = item.files?.filter((f) => f.type === 'feed-photo') || [];
  const videos = item.files?.filter((f) => f.type === 'feed-video') || [];
  return (item?.thumbnail?.thumbnails && item?.thumbnail?.thumbnails[0])
    || (images && images[0] && images[0]?.thumbnails && images[0]?.thumbnails[0])
    || (item?.teaser && item?.teaser?.thumbnails && item?.teaser?.thumbnails[0])
    || (videos && videos[0] && videos[0]?.thumbnails && videos[0]?.thumbnails[0])
    || defaultThumb;
}
