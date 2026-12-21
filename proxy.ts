import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/** Retired segments → canonical expat landing (308). */
const RETIRED_LOCALE_REDIRECTS: Record<string, string> = {
  vi: '/en',
  vn: '/en',
  ru: '/en',
  de: '/en',
  uk: '/ua',
};

const LOCALIZED_BUILDER_PATHS = new Set([
  '/najem',
  '/pracovni',
  '/dpp',
  '/podnajem',
  '/plna-moc',
  '/auto',
  '/success',
  '/stahnout',
  '/zakaznicka-zona',
]);

const CZECH_ONLY_BUILDER_PATHS = new Set([
  '/darovaci',
  '/smlouva-o-dilo',
  '/pujcka',
  '/nda',
  '/kupni',
  '/sluzby',
  '/uznani-dluhu',
  '/spoluprace',
]);

const EXPAT_BLOG_PREFIX = '/blog/expat/';

/** Soukromé routy Case Engine — nikdy indexovat, nikdy sdílet cache. */
const PRIVATE_CASE_PREFIX = '/moje-zakazka';

export function isPrivateCasePath(pathname: string): boolean {
  return pathname === PRIVATE_CASE_PREFIX || pathname.startsWith(`${PRIVATE_CASE_PREFIX}/`);
}

/** Apex domain — canonical public host is www (matches sitemap, metadata, robots.txt). */
const APEX_HOST = 'smlouvahned.cz';
const CANONICAL_HOST = 'www.smlouvahned.cz';

function redirectPermanent(request: NextRequest, pathname: string): NextResponse {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  return NextResponse.redirect(url, 308);
}

function redirectToCanonicalHost(request: NextRequest): NextResponse {
  const url = request.nextUrl.clone();
  url.protocol = 'https:';
  url.host = CANONICAL_HOST;
  return NextResponse.redirect(url, 308);
}

function rewritePathSegment(pathname: string, fromSeg: string, toSeg: string): string {
  if (pathname === `/${fromSeg}`) return `/${toSeg}`;
  if (pathname.startsWith(`/${fromSeg}/`)) {
    return pathname.replace(`/${fromSeg}`, `/${toSeg}`);
  }
  return pathname;
}

export function resolveContentLanguage(
  pathname: string,
  builderLanguage: 'en' | 'ua' | null,
): 'cs' | 'en' | 'uk' {
  if (pathname.startsWith(EXPAT_BLOG_PREFIX)) {
    const slug = pathname.slice(EXPAT_BLOG_PREFIX.length).replace(/\/$/, '');
    if (slug.endsWith('-en')) return 'en';
    if (slug.endsWith('-ua')) return 'uk';
  }

  const firstSegment = pathname.split('/')[1] ?? '';
  if (firstSegment === 'ua' || builderLanguage === 'ua') return 'uk';
  if (firstSegment === 'en' || builderLanguage === 'en') return 'en';
  return 'cs';
}

export function proxy(request: NextRequest) {
  const host = request.headers.get('host')?.split(':')[0]?.toLowerCase();
  if (host === APEX_HOST) {
    return redirectToCanonicalHost(request);
  }

  const pathname = request.nextUrl.pathname;

  // 0) Retired locale segments → canonical /en or /ua (incl. nested paths).
  for (const [seg, target] of Object.entries(RETIRED_LOCALE_REDIRECTS)) {
    if (pathname === `/${seg}` || pathname.startsWith(`/${seg}/`)) {
      const canonicalSeg = target.replace('/', '');
      const nextPath = rewritePathSegment(pathname, seg, canonicalSeg);
      return redirectPermanent(request, nextPath);
    }
  }

  const langQuery = request.nextUrl.searchParams.get('lang')?.trim().toLowerCase();
  const normalizedQueryLocale =
    langQuery === 'en'
      ? 'en'
      : langQuery === 'ua' || langQuery === 'uk' || langQuery === 'ukr'
        ? 'ua'
        : null;

  // Czech-only builders never combine a translated notice or marketing block
  // with a Czech form. Keep attribution/package parameters and drop only the
  // unsupported language selector.
  if (normalizedQueryLocale && CZECH_ONLY_BUILDER_PATHS.has(pathname)) {
    const url = request.nextUrl.clone();
    url.searchParams.delete('lang');
    return NextResponse.redirect(url, 307);
  }

  const response = NextResponse.next();
  const builderLanguage = LOCALIZED_BUILDER_PATHS.has(pathname)
    ? normalizedQueryLocale
    : null;
  response.headers.set('Content-Language', resolveContentLanguage(pathname, builderLanguage));
  if (builderLanguage) {
    response.headers.set('X-Robots-Tag', 'noindex, follow');
  }
  // Soukromý případ nesmí být indexovatelný ani cachovaný sdílenou cache —
  // hlavička platí i pro HTML, které Next vrátí ze statického shellu.
  if (isPrivateCasePath(pathname)) {
    response.headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
    response.headers.set('Cache-Control', 'private, no-store, max-age=0');
    response.headers.set('Referrer-Policy', 'no-referrer');
  }

  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api/|.*\\.(?:png|jpg|jpeg|svg|webp|avif|ico|txt|xml|woff2?)).*)'],
};
