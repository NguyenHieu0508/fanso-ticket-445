import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { slugService } from '@services/slug.service';

// TODO : need handle auto get route list
const STATIC_ROUTE_PREFIXES = [
  '/athlete',
  '/auth',
  '/booster',
  '/contact',
  '/dynamic',
  '/gallery',
  '/home',
  '/invite',
  '/landing',
  '/messages',
  '/nilsummit',
  '/our-mission',
  '/page',
  '/payment',
  '/post',
  '/product',
  '/streaming',
  '/team',
  '/t',
  '/video',
  '/wallet'
];

export async function middleware(request: NextRequest) {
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
  // TODO handle aliass
  // const firstSegment = segments[0];
  // if (firstSegment?.startsWith('@')) {
  //   const aliasSlug = firstSegment.substring(1);
  //   if (await slugService.isAlias(aliasSlug)) {
  //     return NextResponse.rewrite(new URL(`/dynamic/alias/${aliasSlug}`, request.url));
  //   }
  // }

  // handle college
  if (segments.length >= 1 && segments.length <= 3) {
    const collegeSlug = segments[0];
    const checkIsCollege = (await slugService.isCollege(collegeSlug)).data;
    if (checkIsCollege) {
      return NextResponse.rewrite(new URL(`/dynamic/college/${collegeSlug}/${segments[1]}`, request.url));
    }
  }

  // handle high-school
  if (segments.length >= 3 && segments.length <= 5) {
    const [state, district, school] = segments;
    const checkIsState = (await slugService.isState(state)).data;
    if (
      checkIsState
    ) {
      if (segments.length === 3) {
        return NextResponse.rewrite(new URL(`/dynamic/high-school/${state}/${district}/${school}`, request.url));
      }
      if (segments.length === 4) {
        const checkIsSport = (await slugService.isSport(segments[3])).data;
        if (checkIsSport) return NextResponse.rewrite(new URL(`/dynamic/high-school/${state}/${district}/${school}/sport/${segments[3]}`, request.url));
        return NextResponse.rewrite(new URL(`/dynamic/high-school/${state}/${district}/${school}/athlete/${segments[3]}`, request.url));
      }
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next|favicon\\.ico$|robots\\.txt$|sitemap\\.xml$|.*\\.(?:jpg|jpeg|png|svg|gif|css|js|ico|woff2?|ttf|otf|eot|mp4|webm|mp3|json|pdf)$).*)'
  ]
};
