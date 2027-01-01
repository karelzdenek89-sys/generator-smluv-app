import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { NextRequest } from 'next/server';
import sitemap from '../app/sitemap';
import { proxy, resolveContentLanguage } from '../proxy';
import {
  CONTENT_CONSOLIDATION_REDIRECTS,
  RETIRED_CONTENT_PATHS,
} from '../lib/seo/content-consolidation-redirects';
import {
  getExpatBuilderCanonicalAlternates,
  getExpatHreflangLanguages,
} from '../lib/i18n/expat-hreflang';
import { getExpatBlogArticle } from '../lib/i18n/expat-blog-articles';
import { getBlogHreflangAlternates } from '../lib/seo/blog-hreflang-clusters';
import { CZECH_BLOG_ARTICLES } from '../lib/blog-articles';
import { blogArticlePageMetadata } from '../lib/seo/blog-page-metadata';
import { czechDateToIso } from '../lib/seo/czech-date';
import { PORTAL_SITUATIONS } from '../lib/portal/situations';
import { SITE_URL } from '../lib/seo/site';
import { LEGAL_AUDIENCE_LIST } from '../lib/legal/radar';
import { ANSWER_FIRST_ARTICLES, articleHref } from '../lib/portal/articles';
import { PORTAL_TOOLS } from '../lib/portal/tools';
import { buildLlmsFullTxt, buildLlmsTxt } from '../lib/seo/llms-txt';
import { DOCUMENT_CATALOG } from '../lib/document-catalog';
import { PRICING_TIER_CONFIG } from '../lib/pricing';
import { articleSchema, contractOfferSchema } from '../lib/schemas';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CANONICAL_ORIGIN = 'https://www.smlouvahned.cz';
// Prázdné schválně. Adresáře zrušených rout byly smazány — redirect v
// next.config je nikdy nepustil, takže to byl nedostupný kód. A
// `app/smlouva-o-spolupraci` je od 2026-09-11 zase živá stránka, takže pro ni
// kontrola interních hopů musí platit; dokud tu byla, skryla dva odkazy
// mířící na 301.
const RETIRED_ROUTE_DIRS = new Set<string>([]);
const SOURCE_ALLOWLIST = new Set([
  'lib/analytics-reporting.ts',
  'lib/marketing/differentiation.ts',
  'lib/seo/content-consolidation-redirects.ts',
]);

function walk(dir: string): string[] {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    return statSync(path).isDirectory() ? walk(path) : /\.(?:ts|tsx)$/.test(entry) ? [path] : [];
  });
}

function repoPath(path: string): string {
  return relative(ROOT, path).replace(/\\/g, '/');
}

function assertCanonicalUrl(url: string, context: string) {
  const parsed = new URL(url);
  assert.equal(parsed.origin, CANONICAL_ORIGIN, `${context}: non-canonical origin ${parsed.origin}`);
  assert.equal(parsed.search, '', `${context}: query parameters are not allowed`);
  assert.equal(parsed.hash, '', `${context}: fragments are not allowed`);
}

function assertSitemapArchitecture() {
  const entries = sitemap();
  assert.ok(entries.length > 0, 'sitemap must not be empty');
  assert.equal(new Set(entries.map(({ url }) => url)).size, entries.length, 'sitemap contains duplicate URLs');

  const entriesByUrl = new Map(entries.map((entry) => [entry.url, entry]));
  for (const entry of entries) {
    assertCanonicalUrl(entry.url, `sitemap ${entry.url}`);
    const path = new URL(entry.url).pathname.replace(/\/$/, '') || '/';
    assert.ok(!RETIRED_CONTENT_PATHS.includes(path), `retired URL remains in sitemap: ${path}`);

    for (const [language, alternate] of Object.entries(entry.alternates?.languages ?? {})) {
      assertCanonicalUrl(String(alternate), `sitemap hreflang ${language} for ${entry.url}`);
      const targetLanguages = entriesByUrl.get(String(alternate))?.alternates?.languages;
      assert.ok(
        Object.values(targetLanguages ?? {}).includes(entry.url),
        `sitemap hreflang ${language} for ${entry.url} must link back from ${alternate}`,
      );
    }
  }

  for (const [path, contract] of [
    ['/podnajemni-smlouva', 'sublease'],
    ['/plna-moc-online', 'power_of_attorney'],
    ['/prodej-vozidla', 'car_sale'],
  ] as const) {
    const entry = entries.find(({ url }) => url === `${CANONICAL_ORIGIN}${path}`);
    assert.deepEqual(
      entry?.alternates?.languages,
      getExpatHreflangLanguages(contract),
      `${path}: Czech SEO landing must expose the reciprocal sitemap hreflang cluster`,
    );
  }
}

function assertBlogMetadata() {
  const entries = new Map(sitemap().map((entry) => [entry.url, entry]));
  for (const article of CZECH_BLOG_ARTICLES) {
    const dir = join(ROOT, 'app/blog', article.slug);
    const page = readFileSync(join(dir, 'page.tsx'), 'utf8');
    const published = czechDateToIso(article.date);
    const modified = article.dateModified ?? published;
    assert.equal(page.match(/dateTime=["']([^"']+)["']/)?.[1], published, article.slug);
    const entry = entries.get(SITE_URL + article.href);
    assert.equal(new Date(entry!.lastModified!).toISOString().slice(0, 10), modified, article.slug);

    const imagePath = existsSync(join(dir, 'opengraph-image.tsx'))
      ? article.href + '/opengraph-image'
      : '/blog/opengraph-image';
    const metadata = blogArticlePageMetadata(article.slug);
    assert.deepEqual(entry?.images, [SITE_URL + imagePath], article.slug);
    assert.deepEqual(metadata.twitter?.images, [imagePath], article.slug);
    const schema = articleSchema({
      title: article.title, description: article.excerpt, url: article.href, datePublished: published,
    });
    assert.equal(schema.image, SITE_URL + imagePath, article.slug);
  }
}

function assertContractOfferSchema() {
  const previousFlag = process.env.NEXT_PUBLIC_FEATURE_ZAKAZKA_PLUS;
  process.env.NEXT_PUBLIC_FEATURE_ZAKAZKA_PLUS = 'false';
  try {
    const base = ['99', '199'];
    const packagesByPath: Readonly<Record<string, string>> = {
      '/najem': '299',
      '/auto': '299',
      '/pracovni': '599',
    };
    for (const { href } of DOCUMENT_CATALOG) {
      const pkgPrice = packagesByPath[href];
      const expected = pkgPrice ? [...base, pkgPrice] : base;
      const schema = contractOfferSchema(href);
      assert.deepEqual(schema.offers.map(({ price }) => price), expected, href);
      assert.equal(schema.offerCount, String(expected.length), href);
      assert.equal(schema.highPrice, expected.at(-1), href);
    }
    assert.equal(contractOfferSchema('/pracovni').offers.at(-1)?.url, `${CANONICAL_ORIGIN}/balicek-zamestnavatel`);
    assert.equal(contractOfferSchema('/dpp', true).lowPrice, '0');
    assert.equal(contractOfferSchema('/').offerCount, '5');
    assert.equal(contractOfferSchema('/', true).offerCount, '6');

    process.env.NEXT_PUBLIC_FEATURE_ZAKAZKA_PLUS = 'true';
    assert.equal(contractOfferSchema('/smlouva-o-dilo').highPrice, '399');
    assert.equal(contractOfferSchema('/').offerCount, '6');
  } finally {
    if (previousFlag === undefined) delete process.env.NEXT_PUBLIC_FEATURE_ZAKAZKA_PLUS;
    else process.env.NEXT_PUBLIC_FEATURE_ZAKAZKA_PLUS = previousFlag;
  }
}

function assertRedirectArchitecture() {
  // `/smlouva-o-spolupraci` sem patřilo do 2026-09-11. Po přesměrování spadl
  // shluk „spolupráce“ z ~2,0 impresí denně na 0,13, protože obsahová landing
  // nesla rank, kdežto cílový builder ne. Obě role teď existují zvlášť, stejně
  // jako u `/kupni` + `/kupni-smlouva` nebo `/nda` + `/nda-smlouva`.
  assert.deepEqual(CONTENT_CONSOLIDATION_REDIRECTS, [
    { source: '/najemni-smlouva', destination: '/najem', permanent: true },
    { source: '/pracovni-smlouva', destination: '/pracovni', permanent: true },
    { source: '/dohoda-o-provedeni-prace', destination: '/dpp', permanent: true },
  ]);

  // Obnovená landing musí být v sitemap a nesmí být přesměrovaná.
  assert.ok(
    !RETIRED_CONTENT_PATHS.includes('/smlouva-o-spolupraci'),
    '/smlouva-o-spolupraci must stay reachable',
  );

  const expectedCzechAlternates = {
    lease: `${CANONICAL_ORIGIN}/najem`,
    employment: `${CANONICAL_ORIGIN}/pracovni`,
    dpp: `${CANONICAL_ORIGIN}/dpp`,
  } as const;
  for (const [contract, expected] of Object.entries(expectedCzechAlternates)) {
    const languages = getExpatHreflangLanguages(contract as keyof typeof expectedCzechAlternates);
    assert.equal(languages.cs, expected, `${contract}: wrong consolidated Czech hreflang`);
    assert.deepEqual(
      getExpatBuilderCanonicalAlternates(contract as keyof typeof expectedCzechAlternates).languages,
      languages,
      `${contract}: builder metadata must expose reciprocal hreflang`,
    );
    Object.entries(languages).forEach(([language, url]) =>
      assertCanonicalUrl(url, `${contract} hreflang ${language}`),
    );
  }

  const apexResponse = proxy(new NextRequest(
    'https://smlouvahned.cz/blog/dpp-dohoda-provedeni-prace',
    { headers: { host: 'smlouvahned.cz' } },
  ));
  assert.equal(apexResponse.status, 308, 'apex host must redirect permanently');
  assert.equal(
    apexResponse.headers.get('location'),
    `${CANONICAL_ORIGIN}/blog/dpp-dohoda-provedeni-prace`,
    'apex host must redirect directly to the canonical www URL',
  );
}

function assertContentLanguageArchitecture() {
  assert.equal(resolveContentLanguage('/blog/expat/rental-guide-en', null), 'en');
  assert.equal(resolveContentLanguage('/blog/expat/rental-guide-ua', null), 'uk');
  assert.equal(resolveContentLanguage('/en/car-sale-agreement-czech-republic', null), 'en');
  assert.equal(resolveContentLanguage('/ua/car-sale-agreement-czech-republic', null), 'uk');
  assert.equal(resolveContentLanguage('/auto', 'en'), 'en');
  assert.equal(resolveContentLanguage('/auto', 'ua'), 'uk');
  assert.equal(resolveContentLanguage('/blog/dpp-dohoda-provedeni-prace', null), 'cs');

  const localizedBuilder = proxy(new NextRequest(
    `${CANONICAL_ORIGIN}/auto?lang=en`,
    { headers: { host: 'www.smlouvahned.cz' } },
  ));
  assert.equal(localizedBuilder.headers.get('content-language'), 'en');
  assert.equal(localizedBuilder.headers.get('x-robots-tag'), 'noindex, follow');
}

function assertNoInternalRedirectHops() {
  const files = [...walk(join(ROOT, 'app')), ...walk(join(ROOT, 'lib'))];
  for (const file of files) {
    const rel = repoPath(file);
    if (SOURCE_ALLOWLIST.has(rel) || [...RETIRED_ROUTE_DIRS].some((dir) => rel.startsWith(`${dir}/`))) {
      continue;
    }
    const source = readFileSync(file, 'utf8');
    for (const retiredPath of RETIRED_CONTENT_PATHS) {
      const escaped = retiredPath.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const activeLink = new RegExp(`(?:href|guideHref)\\s*(?:=|:)\\s*['"]${escaped}['"]`);
      assert.doesNotMatch(source, activeLink, `${rel}: internal link still targets ${retiredPath}`);
    }
  }
}

function assertCanonicalHostSources() {
  assert.equal(SITE_URL, CANONICAL_ORIGIN, 'canonical SEO origin must not depend on deployment env');
  const sourceFiles = [...walk(join(ROOT, 'app')), ...walk(join(ROOT, 'lib'))];
  for (const file of sourceFiles) {
    const source = readFileSync(file, 'utf8');
    assert.doesNotMatch(source, /https:\/\/smlouvahned\.cz(?:\/|['"`])/, `${repoPath(file)}: apex absolute URL found`);
  }

  const robots = readFileSync(join(ROOT, 'public/robots.txt'), 'utf8');
  assert.match(robots, /Sitemap: https:\/\/www\.smlouvahned\.cz\/sitemap\.xml/);
  assert.doesNotMatch(robots, /https:\/\/smlouvahned\.cz/);

  const vercel = readFileSync(join(ROOT, 'vercel.json'), 'utf8');
  assert.match(vercel, /"destination": "https:\/\/www\.smlouvahned\.cz\/:path\*"/);
}

function assertPriorityCtrCopy() {
  const forms = ['auto', 'darovaci', 'dpp', 'kupni', 'najem', 'nda', 'plna-moc', 'podnajem', 'pracovni', 'pujcka', 'sluzby', 'smlouva-o-dilo', 'spoluprace', 'uznani-dluhu'];
  for (const slug of forms) {
    const source = readFileSync(join(ROOT, 'app', slug, 'layout.tsx'), 'utf8');
    assert.doesNotMatch(source, /(?:title:|PAGE_TITLE =).*?\b20\d{2}\b/i, slug);
  }
  assert.doesNotMatch(readFileSync(join(ROOT, 'app/cenik/page.tsx'), 'utf8'), /Ceník[^'"]*?\b20\d{2}\b/);
  assert.doesNotMatch(readFileSync(join(ROOT, 'lib/i18n/lease-form.ts'), 'utf8'), /h1Main:.*?\b20\d{2}\b/);

  const expectedCopy: Record<string, string> = {
    'app/dpp/layout.tsx': 'DPP online — dohoda o provedení práce v PDF',
    'app/blog/dpp-dohoda-provedeni-prace/page.tsx':
      'DPP 2026 a 2027: limit 300 hodin, odvody a daně',
    'app/blog/zkusebni-doba-2026/page.tsx':
      'Zkušební doba 2027: délka, 4 nebo 8 měsíců',
    'app/blog/plna-moc-2026/page.tsx':
      'Plná moc 2026: vzor, náležitosti a ověření podpisu',
    'app/blog/smlouva-o-dilo-2026/page.tsx':
      'Smlouva o dílo 2026: vzor, náležitosti a chyby',
    'app/blog/minimalni-mzda-dpp-pracovni-smlouva-2026/page.tsx':
      'Minimální mzda 2026 a 2027: DPP a pracovní smlouva',
    'app/blog/valorizace-najemneho-2026/page.tsx':
      'Valorizace nájemného 2026: inflační doložka',
    'app/blog/vraceni-kauce-po-skonceni-najmu-2026/page.tsx':
      'Vrácení kauce 2026: lhůta, zápočty a úroky',
    'app/blog/kupni-smlouva-na-auto-2026/page.tsx':
      'Co má obsahovat kupní smlouva na auto v roce 2026?',
  };
  for (const [path, copy] of Object.entries(expectedCopy)) {
    assert.match(readFileSync(join(ROOT, path), 'utf8'), new RegExp(copy.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  }

  const minimumWageSlug = 'minimum-wage-dpp-czechia-2026-guide-en';
  const minimumWageArticle = getExpatBlogArticle(minimumWageSlug);
  assert.ok(minimumWageArticle?.seoTitle, 'EN minimum-wage guide needs a focused SERP title');
  assert.ok(minimumWageArticle?.seoDescription, 'EN minimum-wage guide needs a focused SERP description');
  assert.ok(`${minimumWageArticle.seoTitle} | SmlouvaHned.cz`.length <= 60, 'EN minimum-wage title is too long');
  assert.ok(minimumWageArticle.seoDescription.length <= 160, 'EN minimum-wage description is too long');

  const expectedMinimumWageAlternates = {
    cs: `${CANONICAL_ORIGIN}/blog/minimalni-mzda-dpp-pracovni-smlouva-2026`,
    en: `${CANONICAL_ORIGIN}/blog/expat/minimum-wage-dpp-czechia-2026-guide-en`,
    uk: `${CANONICAL_ORIGIN}/blog/expat/minimum-wage-dpp-czechia-2026-guide-ua`,
    'x-default': `${CANONICAL_ORIGIN}/blog/minimalni-mzda-dpp-pracovni-smlouva-2026`,
  };
  for (const slug of [
    'minimalni-mzda-dpp-pracovni-smlouva-2026',
    'minimum-wage-dpp-czechia-2026-guide-en',
    'minimum-wage-dpp-czechia-2026-guide-ua',
  ]) {
    assert.deepEqual(getBlogHreflangAlternates(slug), expectedMinimumWageAlternates);
  }
}

function assertPortalArchitecture() {
  const entries = sitemap();
  const urls = new Set(entries.map(({ url }) => new URL(url).pathname));
  for (const path of ['/zakazka', '/zamestnavam', '/nastroje', '/zmeny-2027']) {
    assert.ok(urls.has(path), `portal hub ${path} must be in the sitemap`);
  }
  for (const article of ANSWER_FIRST_ARTICLES) {
    assert.ok(urls.has(articleHref(article)), `answer-first page ${articleHref(article)} must be in the sitemap`);
  }
  for (const tool of PORTAL_TOOLS) {
    assert.ok(urls.has(`/nastroje/${tool.slug}`), `tool /nastroje/${tool.slug} must be in the sitemap`);
  }
  const packageLinks = [
    ...PORTAL_SITUATIONS.flatMap((situation) => situation.documents),
    ...ANSWER_FIRST_ARTICLES.flatMap((article) => article.documents),
    ...PORTAL_TOOLS.flatMap((tool) => tool.related),
  ].filter((link) => link.href === '/balicek-zakazka');
  assert.equal(packageLinks.length > 0, urls.has('/balicek-zakazka'), 'package links must follow availability');

  for (const hub of LEGAL_AUDIENCE_LIST) {
    assert.ok(urls.has(hub.href), `radar hub ${hub.href} must be in the sitemap`);
  }
  for (const privatePath of ['/moje-zakazka', '/moje-zakazka/obnovit', '/api/cron/reminders', '/api/health']) {
    assert.ok(!urls.has(privatePath), `private route ${privatePath} must not be in the sitemap`);
  }

  const robots = readFileSync(join(ROOT, 'public/robots.txt'), 'utf8');
  assert.match(robots, /Disallow: \/moje-zakazka/, 'robots must disallow the private case page');

  const privateCase = proxy(new NextRequest(
    `${CANONICAL_ORIGIN}/moje-zakazka?id=test`,
    { headers: { host: 'www.smlouvahned.cz' } },
  ));
  assert.equal(privateCase.headers.get('x-robots-tag'), 'noindex, nofollow, noarchive', 'private case page must be noindex');

  const hub = proxy(new NextRequest(`${CANONICAL_ORIGIN}/zakazka`, { headers: { host: 'www.smlouvahned.cz' } }));
  assert.equal(hub.headers.get('x-robots-tag'), null, 'public hub must stay indexable');
  assert.equal(hub.headers.get('content-language'), 'cs', 'portal pages are Czech');
}

function assertLlmsTxt() {
  const text = buildLlmsTxt();
  assert.match(text, /^# SmlouvaHned\n\n> /, 'llms.txt must open with the H1 name and a blockquote summary');
  assert.ok(DOCUMENT_CATALOG.length === 14, 'catalog must list all 14 documents');
  for (const doc of DOCUMENT_CATALOG) {
    assert.ok(text.includes(`](${CANONICAL_ORIGIN}${doc.href})`), `llms.txt must link the ${doc.href} builder`);
  }
  assert.ok(text.includes(PRICING_TIER_CONFIG.basic.priceLabel), 'llms.txt must state the basic price');
  assert.ok(text.includes(PRICING_TIER_CONFIG.complete.priceLabel), 'llms.txt must state the extended price');
  assert.ok(text.includes('neposkytuje individuální právní poradenství'), 'llms.txt must state the service scope');
  const sitemapUrls = new Set(sitemap().map((entry) => entry.url.replace(/\/$/, '')));
  for (const [, url] of text.matchAll(/\]\((https?:[^)]+)\)/g)) {
    assertCanonicalUrl(url, 'llms.txt link');
    const path = url.slice(CANONICAL_ORIGIN.length);
    if (['/sitemap.xml', '/llms-full.txt', '/obchodni-podminky', '/gdpr'].includes(path)) continue;
    assert.ok(sitemapUrls.has(url.replace(/\/$/, '')), `llms.txt links ${url}, which is not an indexable sitemap URL`);
  }

  const fullText = buildLlmsFullTxt();
  assert.ok(fullText.length > text.length, 'llms-full.txt must expand upon llms.txt');
  assert.ok(fullText.includes('283/2021 Sb.'), 'llms-full.txt must include Nový stavební zákon citation');
  assert.ok(fullText.includes('235/2004 Sb.'), 'llms-full.txt must include VAT Act citation');
  assert.ok(fullText.includes('134,40 Kč'), 'llms-full.txt must include 2026 minimum hourly wage');
}

assertSitemapArchitecture();
assertBlogMetadata();
assertContractOfferSchema();
assertRedirectArchitecture();
assertContentLanguageArchitecture();
assertNoInternalRedirectHops();
assertCanonicalHostSources();
assertPriorityCtrCopy();
assertPortalArchitecture();
assertLlmsTxt();

console.log('SEO architecture tests passed (redirects, sitemap, www host, hreflang, links, CTR copy, portal routes and llms.txt).');
