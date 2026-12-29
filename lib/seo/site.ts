/** Canonical public origin for metadata, sitemap, hreflang and JSON-LD. */
export const SITE_URL = 'https://www.smlouvahned.cz';

/** Static OG asset; rewritten to /opengraph-image in next.config.ts */
export const OG_IMAGE_PATH = '/og-image.png';

export const DEFAULT_OG_IMAGE = {
  url: OG_IMAGE_PATH,
  width: 1200,
  height: 630,
  alt: 'SmlouvaHned — Czech contracts online',
} as const;

export function absoluteUrl(path: string): string {
  if (path.startsWith('http')) return path;
  return `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;
}

export function canonicalUrl(path: string): string {
  return absoluteUrl(path);
}

// Tyto články zatím nemají vlastní soubor opengraph-image.tsx.
const SHARED_BLOG_IMAGE_PATHS = new Set([
  '/blog/limit-dpp-2027',
  '/blog/vyuctovani-sluzeb-najem',
  '/blog/zruseni-pracovniho-pomeru-ve-zkusebni-dobe',
  '/blog/dovolena-dpp-2026',
  '/blog/vypovedni-doba-pracovni-pomer-2026',
  '/blog/trvaly-pobyt-v-najmu-2026',
  '/blog/zkusebni-doba-2026',
  '/blog/prodej-auta-prodavajici-2026',
  '/blog/najem-na-dobu-urcitou-neurcitou-2026',
]);

export function blogImagePath(href: string): string {
  return SHARED_BLOG_IMAGE_PATHS.has(href) ? '/blog/opengraph-image' : `${href}/opengraph-image`;
}
