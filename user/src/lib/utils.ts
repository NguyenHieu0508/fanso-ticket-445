import { authService } from '@services/auth.service';
import { message } from 'antd';
import getConfig from 'next/config';
import Router from 'next/router';
import { NextPageContext } from 'next/types';

export function redirectLogin(ctx: NextPageContext) {
  if (typeof window !== 'undefined') {
    authService.removeToken();
    Router.replace('/auth/login');
    return;
  }
  // console.log(ctx);
  // fix for production build
  ctx.res.setHeader && ctx.res.setHeader('Set-Cookie', ['token=deleted; Max-Age=0']);
  ctx.res.writeHead && ctx.res.writeHead(302, { Location: '/auth/login' });
  ctx.res.end && ctx.res.end();
}

export function clearToken(ctx: NextPageContext) {
  if (typeof window !== 'undefined') {
    authService.removeToken();
    return;
  }
  // console.log(ctx);
  // fix for production build
  ctx.res.setHeader && ctx.res.setHeader('Set-Cookie', ['token=deleted; Max-Age=0']);
}

export function getImageBase64(img, callback) {
  const reader = new FileReader();
  reader.addEventListener('load', () => callback(reader.result));
  reader.readAsDataURL(img);
}

export async function showError(e, text = 'Something went wrong, please try again later') {
  const error = await e;
  message.error(error?.message || error?.message?.message || text);
}

export function getThumbnail(item, defaultThumb = '/leaf.jpg') {
  const images = item.files?.filter((f) => f.type === 'feed-photo') || [];
  const videos = item.files?.filter((f) => f.type === 'feed-video') || [];
  const thumbUrl = (item?.thumbnail?.thumbnails && item?.thumbnail?.thumbnails[0])
    || (images && images[0] && images[0]?.thumbnails && images[0]?.thumbnails[0])
    || (item?.teaser && item?.teaser?.thumbnails && item?.teaser?.thumbnails[0])
    || (videos && videos[0] && videos[0]?.thumbnails && videos[0]?.thumbnails[0])
    || item?.performer?.avatar
    || defaultThumb;
  const teamLogoUrls = (item?.performer?.teams || [])
    .map((t) => t?.logo?.url)
    .filter(Boolean);
  // random logo url if there are multiple teams
  const randomTeamLogoUrl = teamLogoUrls.length ? teamLogoUrls[Math.floor(Math.random() * teamLogoUrls.length)] : null;
  if (item?.type === 'video') {
    return item?.thumbnail?.url || randomTeamLogoUrl || (videos && videos[0] && videos[0]?.thumbnails && videos[0]?.thumbnails[0]) || thumbUrl;
  }
  if (item?.performer?.teams?.length) {
    return item?.thumbnail?.url || randomTeamLogoUrl || item?.performer?.avatar || thumbUrl;
  }
  return item?.thumbnail?.url || item?.performer?.avatar || thumbUrl;
}

export function getPaywallLogo(feed, teamId?: string) {
  const teams = feed?.performer?.teams || [];
  // Priority 1: specific team from prop
  if (teamId) {
    const matched = teams.find((t) => `${t._id}` === `${teamId}`);
    if (matched?.logo?.url) return matched.logo.url;
  }
  // Priority 2: team user is subscribed to
  const subscribedTeam = teams.find((t) => t.isTeamSubscribed);
  if (subscribedTeam?.logo?.url) return subscribedTeam.logo.url;
  // Priority 3: first team with logo
  const firstTeamWithLogo = teams.find((t) => t?.logo?.url);
  if (firstTeamWithLogo?.logo?.url) return firstTeamWithLogo.logo.url;
  // Fallback
  return '/leaf.jpg';
}

export function checkFileSize(size: number, type = 'image') {
  const { publicRuntimeConfig } = getConfig();
  const fileSize = size / 1024 / 1024;
  let valid = true;
  let maxSize = publicRuntimeConfig.MAX_SIZE_FILE;
  switch (type) {
    case 'image': maxSize = publicRuntimeConfig.MAX_SIZE_IMAGE;
      break;
    case 'video': maxSize = publicRuntimeConfig.MAX_SIZE_VIDEO;
      break;
    case 'teaser': maxSize = publicRuntimeConfig.MAX_SIZE_TEASER;
      break;
    default: maxSize = publicRuntimeConfig.MAX_SIZE_FILE;
  }
  valid = fileSize < maxSize;
  if (!valid) {
    message.error(`File is too large please provide a file ${maxSize}MB or below`);
  }
  return valid;
}
