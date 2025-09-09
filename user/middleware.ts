import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { slugService } from '@services/slug.service';
import search from 'antd/es/transfer/search';

// TODO : need handle auto get route list
const STATIC_ROUTE_PREFIXES = [
  '/alias',
  '/athlete',
  '/auth',
  '/booster',
  '/banking',
  '/college',
  '/contact',
  '/dynamic',
  '/gallery',
  '/home',
  '/hs',
  '/invite',
  '/landing',
  '/messages',
  '/nilsummit',
  '/our-mission',
  '/page',
  '/payment',
  '/post',
  '/product',
  '/profile',
  '/streaming',
  '/team',
  '/video',
  '/wallet'
];

const CASE_PRESERVING_PREFIXES = new Set(['hs', 'college', 'athlete', 'coach', 'team']);

export async function middleware(request: NextRequest) {
  const url = request.nextUrl;
  const { pathname } = request.nextUrl;
  const segments = pathname.split('/').filter(Boolean);

  // skip static assets
  if (
    pathname.startsWith('/_next')
    || pathname.includes('.')
  ) {
    return NextResponse.next();
  }

  // skip static route
  const isStatic = STATIC_ROUTE_PREFIXES.some((prefix) => pathname.startsWith(prefix));
  if (isStatic) {
    return NextResponse.next();
  }

  let changed = false;
  const normalized = segments.map((s) => {
    if (CASE_PRESERVING_PREFIXES.has(s.toLowerCase())) {
      const lower = s.toLowerCase();
      if (s !== lower) { changed = true; return lower; }
    }
    return s;
  });

  if (changed) {
    url.pathname = normalized.join('/');
    return NextResponse.rewrite(url);
  }

  if (segments.length === 1) {
    try {
      const aliasSlug = segments[0];
      const aliasInfo = (await slugService.getAliasBySlug(aliasSlug)).data;
      if (!aliasInfo) return NextResponse.next();

      let rewriteUrl = '';
      switch (aliasInfo.entityType) {
        case 'performer':
          rewriteUrl = `/${aliasInfo.entityInfo.education}/${aliasInfo.entityInfo.username}`;
          break;
        case 'team':
          rewriteUrl = `/college/${aliasInfo.entityInfo.education}/${aliasInfo.entityInfo.slug}`;
          break;
        case 'college':
          rewriteUrl = `/college/${aliasInfo.entityInfo.education}/${aliasInfo.entityInfo.slug}`;
          break;
        case 'school':
          rewriteUrl = aliasInfo.canonicalUrl || `/hs/${aliasInfo.state}/${aliasInfo.slug}`;
          break;
        default:
          return NextResponse.next();
      }
      return NextResponse.rewrite(new URL(rewriteUrl, request.url));
    } catch (err) {
      return NextResponse.next();
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next|favicon\\.ico$|robots\\.txt$|sitemap\\.xml$|.*\\.(?:jpg|jpeg|png|svg|gif|css|js|ico|woff2?|ttf|otf|eot|mp4|webm|mp3|json|pdf)$).*)'
  ]
};
