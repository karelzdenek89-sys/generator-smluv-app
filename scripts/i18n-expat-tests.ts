import { existsSync, readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { Children, isValidElement, type ReactElement, type ReactNode } from 'react';
import ArticleInlineCta from '../app/components/blog/ArticleInlineCta';
import ExpatBlogArticleView from '../app/components/blog/ExpatBlogArticleView';
import SeoLandingTracker from '../app/components/analytics/SeoLandingTracker';
import TrackedLink from '../app/components/analytics/TrackedLink';
import ExpatContractSeoPage from '../app/components/seo/ExpatContractSeoPage';
import { CZECH_BLOG_ARTICLES } from '../lib/blog-articles';
import { czechBlogSitemapEntries } from '../lib/seo/sitemap-blog';
import { getBlogHreflangAlternates } from '../lib/seo/blog-hreflang-clusters';
import { SITE_URL } from '../lib/seo/site';
import {
  EMPLOYMENT_WORK_ELIGIBILITY_NOTICE,
  EN_LEGAL_KEY_TERMS,
  EXPAT_CONTRACT_TYPES,
  getLocaleFromPathname,
  LEGAL_NOTICE,
  normalizeLocale,
  withLocale,
} from '../lib/locale';
import {
  getLeaseFormUi,
  LEASE_FORM_PRIMARY_CZECH_MARKERS,
  LEASE_FORM_PRIMARY_EN_MARKERS,
} from '../lib/i18n/lease-form';
import { getLocalizedIncludedItems } from '../lib/i18n/pricing-locale';
import { buildExpatTranslationSections, hasExpatTranslationAnnex } from '../lib/i18n/expat-translation-registry';
import { getAvailableCheckoutAddons, includesTranslationAnnex, normalizeCheckoutAddons } from '../lib/checkout-addons';
import { LEASE_USE_NOTICE_EN } from '../lib/i18n/safety-copy';
import { renderContractPdf } from '../lib/pdf';
import { extractPdfText } from '../lib/pdf-text';
import { renderContractDocx } from '../lib/docx';
import { buildContractSections } from '../lib/contracts';
import { strFromU8, unzipSync } from 'fflate';
import type { StoredContractData } from '../lib/contracts';
import { EXPAT_CONTRACT_CAPABILITY } from '../lib/locale';
import {
  getBuilderNoticeLabels,
  getLocalizedBuilderCopy,
  getOtherContractsForLocale,
  OTHER_CONTRACTS_CZECH_ONLY_HINT,
} from '../lib/i18n/expat-locale-copy';
import {
  buildLeasePlainPreview,
  getContractPreviewLabels,
} from '../lib/i18n/lease-preview';
import { buildLeasePreviewSections } from '../lib/i18n/lease-preview-sections';
import {
  getAllExpatBlogSlugs,
  getExpatBlogAlternateSlug,
  getExpatBlogArticle,
} from '../lib/i18n/expat-blog-articles';
import { getExpatBlogHreflangAlternates } from '../lib/i18n/expat-blog-sitemap';
import {
  getCarFormUi,
  getDppFormUi,
  getEmploymentFormUi,
  getPoaFormUi,
  getSubleaseFormUi,
} from '../lib/i18n/expat-builder-forms';
import { formatRemoteWorkForContract, REMOTE_WORK_KEYS } from '../lib/i18n/employment-remote-work';
import { buildExpatPreviewSections } from '../lib/i18n/expat-contract-preview';
import {
  EXPAT_SEO_LOCALES,
  EXPAT_SEO_SLUGS,
  getExpatSeoLandingBySlug,
} from '../lib/i18n/expat-seo-landings';
import { getExpatBuilderLanding } from '../lib/i18n/expat-builder-landing';
import { getBilingualShowcaseSamples } from '../lib/marketing/bilingual-showcase';

const root = process.cwd();
const read = (path: string) => readFileSync(`${root}/${path}`, 'utf8');

const MARKETING_SURFACE_FILES = [
  'app/[locale]/page.tsx',
  'app/components/BuilderLocaleNotice.tsx',
  'lib/locale.ts',
  'lib/pdf.ts',
  'app/components/marketing/BilingualAdvantageSection.tsx',
  'app/components/marketing/BilingualShowcase.tsx',
] as const;

const FORBIDDEN_MARKETING = [
  'bilingual pdf',
  'bilingual output',
  'czech-english pdf',
  'english translation included',
  'translated contract',
  'bilingvní pdf',
  'česko-anglická smlouva',
  'překlad smlouvy',
  'certified translation guaranteed',
  'official translation guaranteed',
  'guaranteed for authorities',
  'accepted by foreign police',
  'visa-ready',
  'suitable for immigration proceedings',
  'immigration advice provided',
];

function testLocalePropagation() {
  assert.equal(withLocale('/najem', 'en'), '/najem?lang=en');
  assert.equal(withLocale('/pracovni', 'ua'), '/pracovni?lang=ua');
  assert.equal(withLocale('/smlouva-o-dilo', 'en'), '/smlouva-o-dilo');
  assert.equal(withLocale('/darovaci', 'ua'), '/darovaci');
  assert.equal(withLocale('/', 'en'), '/en');
  assert.equal(withLocale('/', 'ua'), '/ua');
  assert.equal(withLocale('/zakaznicka-zona', 'cs'), '/zakaznicka-zona');
  assert.equal(withLocale('/zakaznicka-zona', 'en'), '/zakaznicka-zona?lang=en');
  assert.equal(withLocale('/zakaznicka-zona#access=example', 'ua'), '/zakaznicka-zona?lang=ua#access=example');
  assert.equal(normalizeLocale('vi'), 'cs');
  assert.equal(normalizeLocale('vn'), 'cs');
  assert.equal(normalizeLocale('ua'), 'ua');
  assert.equal(normalizeLocale('ukr'), 'ua');
  assert.equal(normalizeLocale('uk'), 'ua');
  assert.equal(normalizeLocale('ru'), 'cs');
  assert.equal(normalizeLocale('de'), 'cs');
  assert.equal(normalizeLocale('garbage'), 'cs');
  assert.equal(getLocaleFromPathname('/en/car-sale-agreement-czech-republic'), 'en');
  assert.equal(getLocaleFromPathname('/ua/car-sale-agreement-czech-republic'), 'ua');
  assert.equal(getLocaleFromPathname('/blog/expat/rental-agreement-czech-republic-guide-en'), 'en');
  assert.equal(getLocaleFromPathname('/blog/expat/rental-agreement-czech-republic-guide-ua'), 'ua');
  assert.equal(getLocaleFromPathname('/blog/dpp-dohoda-provedeni-prace'), 'cs');
  assert.equal(getLocaleFromPathname('/auto', 'en'), 'en');

  const landing = read('app/[locale]/page.tsx');
  assert.match(landing, /Most used contracts for foreigners in the Czech Republic/);
  assert.match(landing, /English form · Czech contract \+ full English translation/);
  assert.match(landing, /Available in Czech/);
  assert.match(landing, /redirect\('\/en'\)/);
  assert.match(landing, /іноземців у Чехії/);
  assert.match(landing, /getExpatSeoHref/);
  assert.match(read('lib/i18n/expat-seo-landings.ts'), /rental-agreement-czech-republic/);
  assert.doesNotMatch(landing, /\/ru/);
  assert.doesNotMatch(landing, /\/de/);
  assert.doesNotMatch(landing, /\/vn/);
  assert.doesNotMatch(landing, /🇻🇳/);
  assert.match(landing, /item\.flag/);

  const homepage = read('app/page.tsx');
  assert.match(homepage, /úplném překladu do angličtiny nebo ukrajinštiny/);
  assert.match(homepage, /<BilingualAdvantageSection locale="cs" \/>/);
  assert.match(homepage, /<LanguageSuggestion \/>/);
  assert.match(homepage, /lang="en"[\s\S]*Don’t speak Czech\?/);
  assert.match(homepage, /lang="uk"[\s\S]*Не говорите чеською\?/);
  const foreignStrip = read('app/components/marketing/ForeignReaderStrip.tsx');
  assert.match(foreignStrip, /href: '\/en#translation'/);
  assert.match(foreignStrip, /href: '\/ua#translation'/);
  assert.match(read('app/components/marketing/BilingualAdvantageSection.tsx'), /locale === 'cs' \? <ForeignReaderStrip/);
  const suggestion = read('app/components/marketing/LanguageSuggestion.tsx');
  assert.match(suggestion, /startsWith\('cs'\) \|\| primary\.startsWith\('sk'\)/);
  assert.match(suggestion, /localStorage/);
  assert.match(landing, /<BilingualAdvantageSection locale=\{locale === 'ua' \? 'ua' : 'en'\}/);
  assert.match(homepage, /LanguageSwitcher current="cs"/);
  assert.match(homepage, /ExpatEntryLinks/);
  assert.match(read('lib/i18n/locales.ts'), /nativeName/);
  assert.match(read('app/components/LanguageSwitcher.tsx'), /m\.flag/);
  assert.match(read('app/components/ExpatEntryLinks.tsx'), /Огляд договорів українською/);
  assert.doesNotMatch(homepage, /\/vn/);
  assert.doesNotMatch(homepage, /Bạn cần|ngôn ngữ|label: 'VI'/);

  const builderLocale = read('app/components/BuilderLocaleNotice.tsx');
  assert.match(builderLocale, /useSyncExternalStore/);
  assert.match(builderLocale, /readBuilderLocaleFromBrowser/);
  assert.doesNotMatch(read('lib/locale.ts'), /preferred-locale/);
  assert.doesNotMatch(builderLocale, /readCookie/);

  const proxy = read('proxy.ts');
  assert.match(proxy, /CZECH_ONLY_BUILDER_PATHS/);
  assert.match(proxy, /searchParams\.delete\('lang'\)/);
  assert.doesNotMatch(proxy, /preferred-locale/);

  const sitemap = read('app/sitemap.ts');
  assert.match(read('lib/seo/site.ts'), /https:\/\/www\.smlouvahned\.cz/);
  assert.match(read('public/robots.txt'), /https:\/\/www\.smlouvahned\.cz\/sitemap\.xml/);
  assert.match(read('next.config.ts'), /securityHeaders/);
  assert.match(read('next.config.ts'), /redirects\(\)/);
  assert.match(sitemap, /EXPAT_BUILDER_SITEMAP/);
  assert.match(sitemap, /getExpatSeoPageHreflangAlternates/);
  assert.match(sitemap, /expatBlogSitemapEntries/);
  assert.match(sitemap, /czechBlogSitemapEntries/);
  assert.match(read('lib/blog-articles.ts'), /dpp-vzor-zdarma-2026/);
  assert.doesNotMatch(sitemap, /cs: `\$\{BASE_URL\}\/`,\s*\n\s*en: `\$\{BASE_URL\}\/en\/\$\{slug\}`/);
  assert.doesNotMatch(sitemap, /\/ru/);
  assert.doesNotMatch(sitemap, /\/de/);
  assert.doesNotMatch(sitemap, /\/vn/);

  const seoPage = read('app/[locale]/[expatSeoSlug]/page.tsx');
  assert.match(seoPage, /title: \{ absolute:/);
  assert.match(seoPage, /\/opengraph-image/);
  assert.doesNotMatch(seoPage, /DEFAULT_OG_IMAGE/);

  const expatBlogPage = read('app/blog/expat/[slug]/page.tsx');
  assert.match(expatBlogPage, /getExpatBlogHreflangAlternates/);
  assert.match(expatBlogPage, /inLanguage=\{lang\}/);
  assert.match(read('app/blog/expat/[slug]/opengraph-image.tsx'), /getExpatBlogArticle/);
  assert.match(read('app/blog/expat/[slug]/opengraph-image.tsx'), /status: 404/);
  assert.match(read('app/[locale]/opengraph-image.tsx'), /renderExpatHubOgImage/);
  assert.match(read('app/[locale]/opengraph-image.tsx'), /status: 404/);
  assert.match(read('app/[locale]/[expatSeoSlug]/opengraph-image.tsx'), /getExpatSeoLandingBySlug/);
  const rootLayout = read('app/layout.tsx');
  const localeLayout = read('app/[locale]/layout.tsx');
  assert.doesNotMatch(rootLayout, /next\/headers/);
  assert.match(rootLayout, /RouteChrome/);
  assert.match(read('app/components/RouteChrome.tsx'), /usePathname/);
  assert.match(read('app/components/RouteChrome.tsx'), /getLocaleFromPathname/);
  assert.match(read('app/components/Footer.tsx'), /getLocaleFromPathname/);
  assert.match(read('app/components/CookiesBanner.tsx'), /getLocaleFromPathname/);
  assert.match(read('app/blog/layout.tsx'), /BlogLayoutShell/);
  const blogShell = read('app/components/blog/BlogLayoutShell.tsx');
  assert.match(blogShell, /getLocaleFromPathname/);
  assert.match(blogShell, /data-blog-shell="expat"/);
  assert.doesNotMatch(rootLayout, /ForeignVisitorBanner/);
  assert.match(read('app/page.tsx'), /organizationSchema/);
  assert.match(localeLayout, /ExpatLocaleSchemas/);
  // Jazyk obsahu musí být v odpovědi serveru, ne až po spuštění JavaScriptu:
  // kořenový <html lang> je staticky "cs", proto /en a /ua nesou `lang` na
  // vlastním wrapperu a skript v <head> jen srovná <html>.
  assert.match(localeLayout, /lang=\{htmlLang\}/);
  assert.match(read('lib/locale-bootstrap.ts'), /documentElement\.lang/);
  assert.match(read('app/components/LocalizedBuilderShell.tsx'), /lang=\{isForeign \?/);
  assert.match(read('app/components/blog/BlogLayoutShell.tsx'), /lang=\{articleLocale/);

  // Vyřazené jazykové segmenty už nemají vlastní stránky — redirect 308 je
  // silnější záruka než noindex layout a řeší ho proxy i next.config.
  const nextConfig = read('next.config.ts');
  for (const retired of ['de', 'ru', 'vn', 'vi', 'uk']) {
    assert.ok(
      !existsSync(`${root}/app/${retired}`),
      `Retired locale route app/${retired} must not exist`,
    );
    assert.match(proxy, new RegExp(`${retired}: '/(en|ua)'`));
    assert.match(nextConfig, new RegExp(`source: '/${retired}'`));
  }
  assert.match(proxy, /LOCALIZED_BUILDER_PATHS/);
  assert.match(proxy, /CZECH_ONLY_BUILDER_PATHS/);
  assert.match(proxy, /unsupported language selector/);
}

function testNoMisleadingBilingualMarketing() {
  const blob = MARKETING_SURFACE_FILES.map(read).join('\n').toLowerCase();
  for (const phrase of FORBIDDEN_MARKETING) {
    assert.ok(!blob.includes(phrase), `Misleading marketing phrase found: ${phrase}`);
  }
}

function testSupportedBuilders() {
  const requiredEnglishTitles = [
    'Rental Agreement',
    'Sublease Agreement',
    'Employment Contract',
    'DPP Agreement',
    'Power of Attorney',
    'Car Purchase Agreement',
  ];

  const enByType: Record<string, string> = {
    lease: 'Rental Agreement',
    sublease: 'Sublease Agreement',
    employment: 'Employment Contract',
    dpp: 'DPP Agreement',
    power_of_attorney: 'Power of Attorney',
    car_sale: 'Car Purchase Agreement',
  };
  for (const title of requiredEnglishTitles) {
    const type = Object.entries(enByType).find(([, t]) => t === title)?.[0];
    assert.ok(type, `Unknown title in test list: ${title}`);
    assert.equal(getLocalizedBuilderCopy(type as 'lease', 'en')?.title, title);
  }
  assert.equal(getLocalizedBuilderCopy('lease', 'ua')?.title, 'Договір оренди');

  assert.deepEqual(EXPAT_CONTRACT_TYPES, [
    'lease',
    'sublease',
    'employment',
    'dpp',
    'power_of_attorney',
    'car_sale',
  ]);
}

function testOrdersApiSecurity() {
  const ordersRoute = read('app/api/orders/route.ts');
  assert.match(ordersRoute, /email-only enumeration/i);
  assert.match(ordersRoute, /resolveEmailFromPortalToken/);
  assert.doesNotMatch(
    ordersRoute,
    /get\('email'\)[\s\S]*return NextResponse\.json\(\{ orders \}\)/,
  );
  const customerZone = read('app/zakaznicka-zona/page.tsx');
  assert.doesNotMatch(customerZone, /\/api\/orders\?email=/);
  assert.match(customerZone, /hash\.replace/);
  assert.match(customerZone, /JSON\.stringify\(\{ access \}\)/);
  assert.match(ordersRoute, /export async function POST/);
}

function testUnsupportedContracts() {
  const noticeComponent = `${read('app/components/BuilderLocaleNotice.tsx')}\n${read('lib/locale.ts')}`;
  assert.match(noticeComponent, /getUnsupportedFormNotice/);
  assert.match(noticeComponent, /Czech-only form|Лише чеська форма/);
}

function testLegalCopy() {
  const allCopy = [
    LEGAL_NOTICE.en,
    read('lib/locale.ts'),
    read('app/[locale]/page.tsx'),
    read('app/components/BuilderLocaleNotice.tsx'),
  ].join('\n');

  for (const term of EN_LEGAL_KEY_TERMS) {
    assert.ok(allCopy.includes(term), `Missing legal safety term: ${term}`);
  }
}

function testLegalAccuracyRegressions() {
  const csLease = getLeaseFormUi('cs');
  const enLease = getLeaseFormUi('en');
  const uaLease = getLeaseFormUi('ua');
  for (const copy of [csLease.form.depositWarning, enLease.form.depositWarning, uaLease.form.depositWarning]) {
    assert.match(copy, /3|trojnásob|three/i, 'lease deposit warning must use the 3x statutory cap');
    assert.doesNotMatch(copy, /6|six|šestinásob/i, 'lease deposit warning must not use the old 6x cap');
  }

  const najem = read('app/najem/page.tsx');
  assert.match(najem, /depositNum > rentNum \* 3/);
  assert.doesNotMatch(najem, /depositNum > rentNum \* 6|rentNum \* 6/);

  const preview = read('lib/i18n/lease-preview.ts');
  const annex = read('lib/i18n/expat-pdf-annex.ts');
  assert.match(preview, /primary Czech wording/);
  assert.match(annex, /primary Czech wording/);
  assert.doesNotMatch(`${preview}\n${annex}`, /legally binding|CZECH RENTAL AGREEMENT \(binding\)|обов.?язков/i);

  const carBlog = read('app/blog/kupni-smlouva-na-auto-2026/page.tsx');
  const pdf = read('lib/pdf.ts');
  const contracts = read('lib/contracts.ts');
  assert.match(carBlog, /10 pracovních dnů/);
  assert.match(pdf, /10 pracovních dnů/);
  assert.match(contracts, /10 pracovních dnů[\s\S]{0,220}zápis změny vlastníka/);
  assert.doesNotMatch(carBlog, /15 dnů|15 dní/);
  assert.doesNotMatch(pdf, /zápis změny vlastníka[\s\S]{0,160}15/);
  assert.doesNotMatch(contracts, /zápis změny vlastníka[\s\S]{0,220}15/);

  // Zdroje míří na živé stránky. `app/dohoda-o-provedeni-prace` a
  // `app/pracovni-smlouva` byly smazány 2026-09-12 — redirect v next.config je
  // nikdy nepustil, takže se hlídal text, který nikdo neviděl. Nahradily je
  // jejich kanonické cíle `/dpp` a `/pracovni`.
  const dppPages = [
    read('app/dpp/page.tsx'),
    read('app/blog/dpp-dohoda-provedeni-prace/page.tsx'),
    read('app/blog/dpp-vzor-zdarma-2026/page.tsx'),
    read('app/blog/dpp-dpc-porovnani-2026/page.tsx'),
    read('app/pracovni/page.tsx'),
    read('lib/pdf.ts'),
  ].join('\n');
  assert.match(dppPages, /12 000 Kč/);
  assert.doesNotMatch(dppPages, /11 500 Kč|11500|Do 12 000 Kč|Do 12 000 Kč\/měs/);
  assert.match(dppPages, /Do 11 999 Kč|účast od 12 000 Kč|nedosáhne rozhodného příjmu 12 000 Kč/);

  const dppGuide = read('app/blog/dpp-dohoda-provedeni-prace/page.tsx');
  const dppFreeGuide = read('app/blog/dpp-vzor-zdarma-2026/page.tsx');
  const dppBuilder = read('app/dpp/page.tsx');
  assert.doesNotMatch(dppGuide, /20,80 Kč|nejpozději v den nástupu/);
  assert.match(dppGuide, /Od 1\. července 2026|předregistraci/);
  assert.match(dppGuide, /účast na nemocenském pojištění|výkonu rozhodnutí či exekuci/);
  assert.doesNotMatch(dppFreeGuide, /Odvod od příjmu 4 500 Kč\/měsíc/);
  assert.match(dppFreeGuide, /hranice 4 500 Kč platí pro DPČ/);
  assert.match(dppFreeGuide, /před zahájením práce/);
  assert.doesNotMatch(dppBuilder, /m\?sto|v\?\?i|\?{4,}|Tla\?\?/);
}

function testLeaseEnBuilderUi() {
  const en = getLeaseFormUi('en');
  const najem = read('app/najem/page.tsx');

  assert.equal(withLocale('/najem', 'en'), '/najem?lang=en');
  assert.equal(en.isEnglish, true);
  assert.equal(en.form.sections.landlord.title, 'Landlord');
  assert.equal(en.form.labels.landlordName, 'Landlord’s full name');
  assert.equal(en.form.labels.tenantName, 'Tenant’s full name');
  assert.ok(en.notices.legal.includes('Czech wording prevails'));
  assert.equal(en.notices.leaseUse, LEASE_USE_NOTICE_EN);

  const enBlob = JSON.stringify(en);
  for (const marker of LEASE_FORM_PRIMARY_CZECH_MARKERS) {
    assert.ok(!enBlob.includes(marker), `EN lease UI still contains Czech marker: ${marker}`);
  }

  assert.match(najem, /getLeaseFormUi\(builderLocale\)/);
  assert.match(najem, /<RequiredLeaseLabel htmlFor="f-lease-landlord-name">\{ui\.form\.labels\.landlordName\}/);
  assert.match(najem, /<RequiredLeaseLabel htmlFor="f-lease-tenant-name">\{ui\.form\.labels\.tenantName\}/);
  assert.match(najem, /lang: builderLocale/);
  assert.doesNotMatch(najem, /ui\.notices\.legal/);
  assert.match(read('app/components/BuilderLocaleNotice.tsx'), /LEGAL_NOTICE\[locale\]/);

  const landing = read('app/[locale]/page.tsx');
  assert.match(landing, /coreContractCopy/);
  assert.match(landing, /withLocale\(contract\.href, locale\)/);
}

function testLeaseEnCheckoutItems() {
  const items = getLocalizedIncludedItems('lease', 'basic', null, 'en');
  const blob = items.join(' ').toLowerCase();
  assert.ok(items.length > 0);
  assert.ok(blob.includes('pdf document'));
  assert.ok(!blob.includes('vyplnění dokumentu'));
  assert.ok(!blob.includes('přehledná struktura'));
}

function testLeaseUkCheckoutItems() {
  const items = getLocalizedIncludedItems('lease', 'basic', null, 'ua');
  const blob = items.join(' ').toLowerCase();
  assert.ok(items.length > 0);
  assert.ok(blob.includes('pdf-документ'));
  assert.ok(!blob.includes('pdf document'));
  assert.ok(!blob.includes('vyplnění dokumentu'));
}

function testLeaseLocaleRegression() {
  assert.equal(normalizeLocale('garbage'), 'cs');
  assert.equal(normalizeLocale('vi'), 'cs');
  assert.equal(normalizeLocale('vn'), 'cs');

  const cs = getLeaseFormUi('cs');
  assert.equal(cs.isEnglish, false);
  assert.equal(cs.form.sections.landlord.title, 'Pronajímatel');

  const najem = read('app/najem/page.tsx');
  assert.match(najem, /useBuilderLocale/);
  assert.doesNotMatch(
    najem,
    /placeholder=\{?['"]Celé jméno['"]\}?/,
    'Hardcoded Czech placeholder should not remain in najem builder',
  );
}

function testUnsupportedContractFromEnLanding() {
  const landing = read('app/[locale]/page.tsx');
  assert.match(landing, /getOtherContractsForLocale/);
  assert.match(landing, /OTHER_CONTRACTS_CZECH_ONLY_HINT/);
  const enOther = getOtherContractsForLocale('en');
  assert.ok(enOther.some((c) => c.title === 'Donation Agreement'));
  assert.match(OTHER_CONTRACTS_CZECH_ONLY_HINT.en, /Czech-only/i);
}

function testEmploymentEligibilityInBuilders() {
  const safety = read('lib/i18n/safety-copy.ts');
  const pracovni = read('app/pracovni/page.tsx');
  const dpp = read('app/dpp/page.tsx');
  const notice = read('app/components/BuilderLocaleNotice.tsx');

  assert.ok(safety.includes('EMPLOYMENT_WORK_ELIGIBILITY_NOTICE_EN'));
  assert.ok(
    EMPLOYMENT_WORK_ELIGIBILITY_NOTICE.includes(
      'does not verify whether a foreign national is allowed to work',
    ),
  );
  assert.ok(
    EMPLOYMENT_WORK_ELIGIBILITY_NOTICE.includes(
      'Before signing, the parties should verify',
    ),
  );
  assert.match(pracovni, /ContractLandingSection/);
  assert.match(dpp, /ContractLandingSection/);
  assert.match(read('app/components/ContractLandingSection.tsx'), /BuilderLocaleNotice/);
  assert.match(notice, /getEmploymentWorkEligibilityNotice/);
}

function testLeaseEnglishContractSections() {
  const data: StoredContractData = {
    contractType: 'lease',
    tier: 'basic',
    lang: 'en',
    landlordName: 'Jan Novak',
    tenantName: 'John Doe',
    flatAddress: 'Prague',
    rentAmount: '20000',
    startDate: '2026-06-01',
    duration: 'fixed',
    endDate: '2027-05-31',
    depositAmount: '20000',
  };
  const sections = buildExpatTranslationSections('lease', 'en', data);
  assert.ok(sections.some((s) => s.title.includes('PARTIES')));
  assert.ok(sections.some((s) => s.body.some((line) => line.includes('Landlord:'))));
  assert.match(read('lib/pdf.ts'), /buildExpatTranslationSections/);
  assert.match(read('lib/pdf.ts'), /renderExpatTranslationAnnex/);
  const ukSections = buildExpatTranslationSections('lease', 'ua', data);
  assert.ok(ukSections.some((s) => s.title.includes('СТОРОНИ')));
  const enText = sections.flatMap((section) => section.body).join(' ');
  const ukText = ukSections.flatMap((section) => section.body).join(' ');
  assert.match(enText, /§ 2285 of the Civil Code/);
  assert.match(ukText, /§ 2285/);
  assert.doesNotMatch(`${enText}\n${ukText}`, /Section 2230|§ 2230|within one month|протягом місяця/);
  assert.doesNotMatch(read('lib/contracts-i18n/lease.ts'), /§ 2230/);
  // `app/najemni-smlouva` smazáno 2026-09-12 (nedostupné za 301); kontrola
  // přechází na kanonický cíl `/najem`.
  assert.doesNotMatch(read('app/najem/page.tsx'), /vrátit do jednoho měsíce/);
}

function testExpatCapabilityDifferentiation() {
  for (const key of ['lease', 'employment', 'dpp', 'sublease', 'power_of_attorney', 'car_sale'] as const) {
    assert.match(EXPAT_CONTRACT_CAPABILITY.en[key], /English form · Czech PDF \+ complete English translation/i);
    assert.match(EXPAT_CONTRACT_CAPABILITY.en[key], /not certified or official/i);
    assert.match(EXPAT_CONTRACT_CAPABILITY.ua[key], /повний український переклад/i);
  }
}

function testExpatBuilderFormsLocalized() {
  const czechLandingMarkers = ['Sestaveno dle', 'Vyplňte údaje dokumentu', 'Zobrazí se náhled'];
  const localizedContracts = [
    'employment',
    'dpp',
    'sublease',
    'power_of_attorney',
    'car_sale',
  ] as const;
  for (const locale of ['en', 'ua'] as const) {
    const sub = getSubleaseFormUi(locale);
    assert.equal(sub.isLocalized, true);
    assert.ok(sub.fields.landlordName);
    assert.ok(sub.landing.benefits.length >= 3);
    assert.ok(sub.landing.faq.length >= 2);
    for (const m of czechLandingMarkers) {
      assert.ok(!JSON.stringify(sub.landing).includes(m), `sublease ${locale} still has CS: ${m}`);
    }
    const emp = getEmploymentFormUi(locale);
    assert.ok(emp.page.placeholders.jobTitle);
    assert.equal(emp.remoteWorkValues.full, REMOTE_WORK_KEYS.full);
    const dpp = getDppFormUi(locale);
    assert.ok(dpp.fields.employerIco);
    assert.ok(dpp.options.durationFixed);
    const poa = getPoaFormUi(locale);
    assert.equal(poa.isLocalized, true);
    assert.ok(poa.fields.principalName);
    const car = getCarFormUi(locale);
    assert.equal(car.isLocalized, true);
    assert.ok(car.fields.sellerName);

    for (const contract of localizedContracts) {
      const guideHref = getExpatBuilderLanding(contract, locale).guideHref;
      const slug = guideHref.replace('/blog/expat/', '');
      assert.ok(
        getExpatBlogArticle(slug),
        `${contract}/${locale} builder links to missing guide ${guideHref}`,
      );
    }
  }
  const leasePage = read('app/najem/page.tsx');
  assert.match(leasePage, /rental-agreement-czech-republic-guide-en/);
  assert.match(leasePage, /rental-agreement-czech-republic-guide-ua/);
  assert.equal(formatRemoteWorkForContract(REMOTE_WORK_KEYS.full, 'en'), 'full remote (100 %)');
  assert.equal(formatRemoteWorkForContract('plný remote (100 %)', 'cs'), 'plný home office (100 %)');
  const subleasePreview = buildExpatPreviewSections('sublease', 'en', {
    contractType: 'sublease',
    tier: 'basic',
    lang: 'en',
    landlordName: 'Jan Novak',
    tenantName: 'John Doe',
    flatAddress: 'Prague',
    rentAmount: '15000',
    startDate: '2026-06-01',
    duration: 'fixed',
    endDate: '2027-05-31',
  } as StoredContractData);
  assert.ok(subleasePreview.length > 0);
}

function testExpatContractTranslationBuilders() {
  assert.equal(hasExpatTranslationAnnex('employment', 'en'), true);
  assert.equal(hasExpatTranslationAnnex('gift', 'en'), false);

  const employment: StoredContractData = {
    contractType: 'employment',
    tier: 'basic',
    lang: 'en',
    employerName: 'ACME s.r.o.',
    employeeName: 'Jane Doe',
    jobTitle: 'Developer',
    workPlace: 'Prague',
    startDate: '2026-06-01',
    salary: '50000',
    salaryType: 'monthly',
  };
  const enSections = buildExpatTranslationSections('employment', 'en', employment);
  assert.ok(enSections.some((s) => s.title === 'I. CONTRACTING PARTIES'));
  assert.ok(buildExpatTranslationSections('dpp', 'en', { ...employment, contractType: 'dpp', taskDescription: 'IT support', workPlace: 'Prague', estimatedHours: '40' }).length > 3);
  assert.ok(buildExpatTranslationSections('dpp', 'en', { ...employment, contractType: 'dpp', taskDescription: 'Task', workPlace: 'Brno', estimatedHours: '20' }).some((s) => s.title.includes('TASK')));
}

function testLeaseUkBuilderUi() {
  const uaForm = getLeaseFormUi('ua');
  assert.equal(withLocale('/najem', 'ua'), '/najem?lang=ua');
  assert.equal(uaForm.isEnglish, true);
  assert.equal(uaForm.form.sections.landlord.title, 'Орендодавець');
  assert.equal(uaForm.form.labels.landlordName, 'Повне ім’я орендодавця');
  assert.equal(uaForm.form.labels.tenantName, 'Повне ім’я орендаря');
  assert.ok(uaForm.notices.legal.includes('чеськ'));
  assert.equal(uaForm.form.title, 'Заповніть дані документа');
  assert.equal(uaForm.paymentModal.includedHeading, 'Включено');

  const ukSurface = [
    uaForm.form.title,
    uaForm.form.sections.landlord.title,
    uaForm.form.sections.tenant.title,
    uaForm.sidebar.generateCta,
    uaForm.paymentModal.unlockHeading,
    uaForm.checkoutSummary.title,
    uaForm.tierSelector.heading,
    ...uaForm.landing.benefits.map((b) => b.text),
  ].join('\n');
  for (const marker of LEASE_FORM_PRIMARY_CZECH_MARKERS) {
    assert.ok(!ukSurface.includes(marker), `UA lease UI still contains Czech marker: ${marker}`);
  }
  for (const marker of LEASE_FORM_PRIMARY_EN_MARKERS) {
    assert.ok(!ukSurface.includes(marker), `UA lease UI still contains English marker: ${marker}`);
  }
}

function testBuilderNoticeUkCopy() {
  const notice = read('app/components/BuilderLocaleNotice.tsx');
  assert.match(notice, /getLeaseUseNotice/);
  assert.match(notice, /getEmploymentWorkEligibilityNotice/);
  assert.match(notice, /getBuilderNoticeLabels/);
  assert.equal(getBuilderNoticeLabels('ua').steps, 'Кроки');
  assert.equal(getBuilderNoticeLabels('ua').keyFields, 'Ключові поля');
}

function testUkLandingLocalizedCards() {
  const landing = read('app/[locale]/page.tsx');
  assert.match(landing, /coreContractCopy/);
  assert.match(landing, /getLocalizedBuilderCopy/);
  assert.match(landing, /getOtherContractsForLocale/);
  assert.equal(getLocalizedBuilderCopy('lease', 'ua')?.title, 'Договір оренди');
  assert.equal(getLocalizedBuilderCopy('gift', 'ua')?.title, 'Договір дарування');
}

async function testLeaseUkPdfTextContent() {
  const minimalLease: StoredContractData = {
    contractType: 'lease',
    tier: 'basic',
    lang: 'ua',
    addOns: ['bilingual_annex'],
    landlordName: 'Орендодавець Тест',
    tenantName: 'Орендар Тест',
    flatAddress: 'Praha 1',
    rentAmount: '20000',
    startDate: '2026-06-01',
    endDate: '2027-05-31',
    duration: 'fixed',
    handoverDate: '2026-06-01',
  };
  const pdf = await renderContractPdf(minimalLease);
  const text = await extractPdfText(pdf);
  const lower = text.toLowerCase();
  assert.match(lower, /чеський договір з пояснювальним|чеський договір/i);
  assert.match(lower, /пояснювальний\s+додаток\s+українською/);
  assert.match(lower, /i\. сторони|сторони/);
  assert.match(lower, /орендодавець тест/);
}

function testLeasePreviewHelpers() {
  const form = {
    landlordName: 'Jan Novák',
    tenantName: 'John Doe',
    flatAddress: 'Praha',
    rentAmount: '15000',
    utilityAmount: '3000',
    depositAmount: '30000',
    startDate: '2026-01-01',
    handoverDate: '2026-01-01',
    duration: 'indefinite' as const,
    endDate: '',
    landlordId: '',
    landlordAddress: '',
    landlordOP: '',
    tenantId: '',
    tenantAddress: '',
    tenantOP: '',
    flatLayout: '',
    flatArea: '',
    flatUnitNumber: '',
    ownershipSheet: '',
    cadastralArea: '',
    parcelNumber: '',
    floor: '',
    paymentDay: '15',
    bankAccount: '',
    variableSymbol: '',
    keysCount: '2',
    electricityMeter: '',
    electricityMeterSerial: '',
    gasMeter: '',
    gasMeterSerial: '',
    waterMeter: '',
    waterMeterSerial: '',
    hotWaterMeter: '',
    hotWaterMeterSerial: '',
    equipmentList: '',
    knownDefects: '',
    allowPets: false,
    allowSmoking: false,
    allowAirbnb: false,
    strictPenalties: true,
    inspectionAllowed: true,
    maxOccupants: '2',
    businessUseAllowed: false,
    includeInflationIndexation: false,
  };

  const csSections = buildLeasePreviewSections('cs', form, null);
  const csTitles = csSections.map(s => s.title).join(' ');
  assert.match(csTitles, /SMLUVNÍ STRANY|strany/i);

  const enSections = buildLeasePreviewSections('en', form, null);
  const enTitles = enSections.map(s => s.title).join(' ');
  assert.match(enTitles, /Parties/i);

  const enPlain = buildLeasePlainPreview('en', form, 18000);
  assert.match(enPlain, /CZECH RENTAL AGREEMENT \(primary Czech wording\)/i);
  assert.doesNotMatch(enPlain, /binding/i);
  assert.match(enPlain, /John Doe/);

  const csPlain = buildLeasePlainPreview('cs', form, 18000);
  assert.match(csPlain, /NÁJEMNÍ SMLOUVA/i);

  assert.ok(getContractPreviewLabels('en')?.kicker);
  assert.equal(getContractPreviewLabels('cs'), null);
}

function testSeoRentalLandingPage() {
  const page = read('lib/i18n/expat-seo-landings.ts');
  assert.match(page, /Rental Agreement in the Czech Republic/);
  const pageFlat = page.replace(/\s+/g, ' ');
  assert.match(
    pageFlat,
    /Fill in the rental form in English and get the Czech rental agreement together with a complete English translation of every article/,
  );
  assert.match(page, /Create rental agreement/);
  assert.match(page, /builderHref: `\$\{builderPath\}\?lang=\$\{locale\}`/);
  assert.match(page, /not a law firm/i);
  assert.match(page, /not certified or official/i);
  assert.match(page, /does not guarantee acceptance by any authority/i);
  assert.match(page, /complete English translation of every article/i);
  assert.match(page, /EXPAT_CONTRACT_ROUTES\[contractKey\]/);
  assert.match(page, /Договір оренди в Чехії/);
  assert.match(page, /повний український переклад кожної статті/);

  const forbidden = [
    'visa-ready',
    'accepted by foreign police',
    'certified translation guaranteed',
    'we provide legal advice',
    'immigration advice provided',
  ];
  const lower = page.toLowerCase();
  for (const phrase of forbidden) {
    assert.ok(!lower.includes(phrase), `SEO page contains forbidden phrase: ${phrase}`);
  }
}

function testLocalizedBlogArticles() {
  const articles = read('lib/blog-articles.ts');
  const expatArticles = read('lib/i18n/expat-blog-articles.ts');
  const expatView = read('app/components/blog/ExpatBlogArticleView.tsx');
  const sitemap = read('app/sitemap.ts');
  const landing = read('app/[locale]/page.tsx');

  const enRental = getExpatBlogArticle('rental-agreement-czech-republic-guide-en');
  const uaRental = getExpatBlogArticle('rental-agreement-czech-republic-guide-ua');
  assert.ok(enRental);
  assert.ok(uaRental);
  assert.equal(enRental.builderHref, '/najem?lang=en');
  assert.equal(uaRental.builderHref, '/najem?lang=ua');
  assert.equal(enRental.seoLandingHref, '/en/rental-agreement-czech-republic');
  assert.equal(uaRental.seoLandingHref, '/ua/rental-agreement-czech-republic');
  const enRentalAlternates = getExpatBlogHreflangAlternates(enRental.slug);
  const uaRentalAlternates = getExpatBlogHreflangAlternates(uaRental.slug);
  assert.deepEqual(enRentalAlternates, uaRentalAlternates, 'paired expat articles need reciprocal hreflang');
  assert.equal(
    enRentalAlternates?.['x-default'],
    `${SITE_URL}/blog/expat/${enRental.slug}`,
    'paired expat articles use the English guide as a stable x-default',
  );
  for (const slug of getAllExpatBlogSlugs()) {
    const article = getExpatBlogArticle(slug);
    const alternateSlug = getExpatBlogAlternateSlug(slug);
    if (!article || article.audience !== 'en' || !alternateSlug) continue;
    assert.deepEqual(
      getExpatBlogHreflangAlternates(slug),
      getExpatBlogHreflangAlternates(alternateSlug),
      `${slug} and ${alternateSlug} need the same reciprocal hreflang map`,
    );
  }
  const enEmployment = getExpatBlogArticle('employment-contract-czech-republic-guide-en');
  assert.ok(enEmployment);
  assert.equal(enEmployment.seoLandingHref, '/en/employment-contract-czech-republic');
  assert.match(enRental.disclaimer.body, /not a substitute/i);
  assert.match(enRental.sections.map((section) => section.paragraphs.join(' ')).join(' '), /not a certified translation/i);

  assert.match(articles, /EXPAT_BLOG_META/);
  assert.match(articles, /EXPAT_BLOG_ARTICLES_LIST/);
  assert.match(expatArticles, /rental-agreement-czech-republic-guide-en/);
  assert.match(expatArticles, /rental-agreement-czech-republic-guide-ua/);
  assert.match(expatArticles, /employment-contract-czech-republic-guide-en/);
  assert.match(expatArticles, /power-of-attorney-czech-republic-guide-ua/);
  assert.match(expatView, /withLocale\(EXPAT_CONTRACT_ROUTES\[item\.contract\], locale\)/);
  assert.match(expatView, /item\.seoHref/);
  assert.match(expatArticles, /getExpatSeoHref/);
  assert.match(read('lib/locale.ts'), /readBuilderLocaleFromBrowser/);
  assert.match(read('lib/packages.ts'), /getStripePriceIdForCheckout/);
  assert.match(expatArticles, /getExpatBlogAlternateSlug/);
  assert.match(sitemap, /expatBlogSitemapEntries/);
  assert.match(read('app/[locale]/layout.tsx'), /ExpatLocaleSchemas/);
  assert.match(landing, /\/blog\/expat\/foreigners-czech-contracts-guide-en/);
  assert.match(landing, /\/blog\/expat\/foreigners-czech-contracts-guide-ua/);
  assert.doesNotMatch(expatArticles.toLowerCase(), /visa-ready|accepted by foreign police|certified translation guaranteed|official translation guaranteed/);

  const augustClusters = [
    {
      cs: 'dovolena-dpp-2026',
      en: 'dpp-holiday-czechia-2026-guide-en',
      ua: 'dpp-holiday-czechia-2026-guide-ua',
    },
    {
      cs: 'vypovedni-doba-pracovni-pomer-2026',
      en: 'employment-notice-period-czechia-2026-guide-en',
      ua: 'employment-notice-period-czechia-2026-guide-ua',
    },
    {
      cs: 'trvaly-pobyt-v-najmu-2026',
      en: 'registered-address-rental-czechia-2026-guide-en',
      ua: 'registered-address-rental-czechia-2026-guide-ua',
    },
  ] as const;

  for (const cluster of augustClusters) {
    const en = getExpatBlogArticle(cluster.en);
    const ua = getExpatBlogArticle(cluster.ua);
    assert.ok(en, `Missing EN article ${cluster.en}`);
    assert.ok(ua, `Missing UA article ${cluster.ua}`);
    assert.equal(en.dateTime, '2026-08-13');
    assert.equal(ua.dateTime, '2026-08-13');
    assert.ok(en.officialSources?.length, `${cluster.en} must cite official sources`);
    assert.ok(ua.officialSources?.length, `${cluster.ua} must cite official sources`);
    assert.match(en.disclaimer.body, /not a law firm/i);
    assert.match(ua.disclaimer.body, /не юридична фірма/i);

    const alternates = getBlogHreflangAlternates(cluster.cs);
    assert.ok(alternates, `Missing hreflang cluster for ${cluster.cs}`);
    assert.match(alternates.en, new RegExp(`${cluster.en}$`));
    assert.match(alternates.uk, new RegExp(`${cluster.ua}$`));
    assert.match(alternates.cs, new RegExp(`${cluster.cs}$`));
    assert.deepEqual(getBlogHreflangAlternates(cluster.en), alternates);
    assert.deepEqual(getBlogHreflangAlternates(cluster.ua), alternates);
  }

  assert.match(expatView, /Official sources/);
  assert.match(expatView, /Офіційні джерела/);
  assert.match(expatView, /When to consult an attorney/);
  assert.match(expatView, /Коли звернутися до адвоката/);
}

function testExpatSeoLandingPages() {
  const seo = read('lib/i18n/expat-seo-landings.ts');
  const seoPage = read('app/[locale]/[expatSeoSlug]/page.tsx');
  const sitemap = read('app/sitemap.ts');
  assert.match(seo, /employment-contract-czech-republic/);
  assert.match(seo, /dpp-agreement-czech-republic/);
  assert.match(seo, /sublease-agreement-czech-republic/);
  assert.match(seo, /power-of-attorney-czech-republic/);
  assert.match(seo, /car-sale-agreement-czech-republic/);
  assert.match(seoPage, /getExpatSeoLandingBySlug/);
  assert.match(seoPage, /EXPAT_SEO_SLUGS/);
  assert.match(seoPage, /\/opengraph-image/);
  assert.doesNotMatch(seoPage, /DEFAULT_OG_IMAGE/);
  assert.match(read('app/[locale]/[expatSeoSlug]/opengraph-image.tsx'), /renderExpatSeoOgImageBySlug/);
  assert.match(sitemap, /EXPAT_SEO_SLUGS/);
  assert.match(sitemap, /EXPAT_BUILDER_SITEMAP\.map/);
  assert.match(sitemap, /getExpatSeoPageHreflangAlternates/);
  assert.match(read('app/components/seo/ExpatContractSeoPage.tsx'), /blogGuideHref/);
  assert.match(read('app/najem/layout.tsx'), /getExpatContractHreflangAlternates\('lease'\)/);
}

function testCzechOnlyRelatedBuilderLinksAreDirectAndDisclosed() {
  const contractsWithDedicatedLandingCopy = [
    'employment',
    'dpp',
    'sublease',
    'power_of_attorney',
    'car_sale',
  ] as const;
  for (const contractType of contractsWithDedicatedLandingCopy) {
    for (const locale of ['en', 'ua'] as const) {
      for (const alternative of getExpatBuilderLanding(contractType, locale).whenOther) {
        const targetPath = alternative.href.split('?')[0];
        if (['/sluzby', '/spoluprace', '/smlouva-o-dilo'].includes(targetPath)) {
          assert.equal(
            alternative.href,
            targetPath,
            `${contractType}/${locale} Czech-only builder link must not trigger a locale redirect`,
          );
          const disclosure = `${alternative.label} ${alternative.text}`;
          assert.match(
            disclosure,
            locale === 'en' ? /Czech (?:form|only)/i : /чеською|чеськ/i,
            `${contractType}/${locale} must disclose that ${alternative.href} is Czech-only`,
          );
        }
      }
    }
  }
}

type TestElementProps = Record<string, unknown> & { children?: ReactNode };

function collectElementsByType(
  node: ReactNode,
  componentType: ReactElement['type'],
  matches: ReactElement<TestElementProps>[] = [],
): ReactElement<TestElementProps>[] {
  Children.forEach(node, (child) => {
    if (!isValidElement<TestElementProps>(child)) return;
    if (child.type === componentType) matches.push(child);
    collectElementsByType(child.props.children, componentType, matches);
  });
  return matches;
}

function testCzechOnlyExpatBlogCtasAreDirectAndDisclosed() {
  const czechOnlyPaths = new Set(['/spoluprace', '/smlouva-o-dilo']);
  const affectedArticles = new Set<string>();
  const renderedLinks: Array<{
    audience: 'en' | 'ua';
    body?: string;
    href: string;
    label: string;
    slug: string;
  }> = [];

  for (const slug of getAllExpatBlogSlugs()) {
    const article = getExpatBlogArticle(slug);
    assert.ok(article, `Missing expat article data for ${slug}`);
    const tree = ExpatBlogArticleView({ article });

    for (const cta of collectElementsByType(tree, ArticleInlineCta)) {
      const href = String(cta.props.href);
      if (!czechOnlyPaths.has(href.split(/[?#]/)[0])) continue;
      affectedArticles.add(slug);
      renderedLinks.push({
        audience: article.audience,
        body: String(cta.props.body),
        href,
        label: String(cta.props.buttonLabel),
        slug,
      });
    }

    for (const link of collectElementsByType(tree, TrackedLink)) {
      const href = String(link.props.href);
      if (!czechOnlyPaths.has(href.split(/[?#]/)[0])) continue;
      affectedArticles.add(slug);
      renderedLinks.push({
        audience: article.audience,
        href,
        label: String(link.props.children),
        slug,
      });
    }
  }

  assert.equal(affectedArticles.size, 10, 'Expected 10 current EN/UA articles with Czech-only form CTAs');
  assert.equal(renderedLinks.length, 28, 'Expected all 28 rendered Czech-only form links to be audited');

  for (const link of renderedLinks) {
    const pathname = link.href.split(/[?#]/)[0];
    assert.equal(
      link.href,
      pathname,
      `${link.slug} Czech-only CTA must keep a queryless direct URL: ${link.href}`,
    );
    assert.match(
      link.label,
      link.audience === 'en' ? /Czech-only/i : /лише чеською/i,
      `${link.slug} link label must disclose that ${pathname} is Czech-only: ${link.label}`,
    );
    assert.doesNotMatch(
      `${link.label} ${link.body ?? ''}`,
      link.audience === 'en' ? /English-guided|English form|\(EN\)/i : /українською|\(UA\)/i,
      `${link.slug} must not promise an EN/UA interface for ${pathname}`,
    );
    if (link.body) {
      assert.match(
        link.body,
        link.audience === 'en' ? /(?:interface|form).*(?:only in Czech|Czech-only)/i : /(?:інтерфейс|форма).*лише чеською/i,
        `${link.slug} CTA body must explicitly disclose the Czech-only interface`,
      );
    }
  }
}

function testExpatSeoAnalyticsWiring() {
  assert.match(
    read('app/components/analytics/SeoLandingTracker.tsx'),
    /trackEvent\('seo_landing_view'/,
    'SEO landing tracker must emit seo_landing_view',
  );

  for (const locale of EXPAT_SEO_LOCALES) {
    for (const slug of EXPAT_SEO_SLUGS) {
      const content = getExpatSeoLandingBySlug(slug, locale);
      assert.ok(content, `Missing ${locale} SEO landing content for ${slug}`);

      const expectedPathname = `/${locale}/${slug}`;
      const tree = ExpatContractSeoPage({ locale, content });
      const trackers = collectElementsByType(tree, SeoLandingTracker);
      assert.equal(trackers.length, 1, `${expectedPathname} must mount one SEO landing tracker`);
      assert.equal(trackers[0].props.pathname, expectedPathname);
      assert.equal(trackers[0].props.label, content.breadcrumbLabel);

      const productCtas = collectElementsByType(tree, TrackedLink)
        .filter((element) => element.props.href === content.builderHref);
      assert.equal(productCtas.length, 2, `${expectedPathname} must track both product CTAs`);

      const ctaTypes = new Set<string>();
      for (const cta of productCtas) {
        const params = cta.props.eventParams as Record<string, unknown>;
        assert.equal(cta.props.eventName, 'seo_landing_cta_click');
        assert.equal(params.source, 'seo_landing');
        assert.equal(params.surface, 'seo_landing');
        assert.equal(params.pathname, expectedPathname);
        assert.equal(params.destination, content.builderHref);
        ctaTypes.add(String(params.cta_type));
      }
      assert.deepEqual(
        [...ctaTypes].sort(),
        ['footer_primary', 'hero_primary'],
        `${expectedPathname} must distinguish hero and final CTA placement`,
      );
    }
  }
}

function testE2eFlowStaticPaths() {
  const seo = read('lib/i18n/expat-seo-landings.ts');
  const seoPage = read('app/[locale]/[expatSeoSlug]/page.tsx');
  const najem = read('app/najem/page.tsx');
  assert.match(seo, /builderHref: `\$\{builderPath\}\?lang=\$\{locale\}`/);
  assert.match(seoPage, /getExpatSeoLandingBySlug/);
  assert.match(seoPage, /EXPAT_SEO_SLUGS/);
  assert.match(najem, /lang: builderLocale/);
  assert.match(najem, /BuilderCheckoutSummary/);
  assert.match(read('lib/packages.ts'), /getLocalizedIncludedItems/);
}

/** The homepage showcase must be real generator output, fully translated. */
function testBilingualShowcaseSamples() {
  const samples = getBilingualShowcaseSamples();
  assert.deepEqual(samples.map((sample) => sample.key), ['lease', 'employment', 'car_sale']);
  for (const sample of samples) {
    assert.ok(sample.cs.paragraphs.length >= 2, `${sample.key}: showcase needs at least two paragraphs`);
    for (const language of ['en', 'ua'] as const) {
      const translation = sample.translations[language];
      assert.equal(translation.paragraphs.length, sample.cs.paragraphs.length, `${sample.key}/${language}: paragraph count`);
      assert.equal(translation.title.split(' ')[0], sample.cs.title.split(' ')[0], `${sample.key}/${language}: article number`);
      translation.paragraphs.forEach((paragraph, index) => {
        assert.notEqual(paragraph, sample.cs.paragraphs[index], `${sample.key}/${language}: paragraph ${index + 1} left in Czech`);
        assert.doesNotMatch(paragraph, /[ěščřžůĚŠČŘŽŮ]/, `${sample.key}/${language}: paragraph ${index + 1} contains Czech`);
      });
    }
  }
  assert.match(samples[0].cs.paragraphs[0], /18\s500 Kč/);
  assert.match(samples[0].translations.en.paragraphs[0], /CZK 18\s500/);
}

async function testTranslationIncludedForExpatBuyers() {
  // EN/UA buyers get the complete translation in the price; the paid add-on is not offered to them.
  for (const locale of ['en', 'ua'] as const) {
    const offered = getAvailableCheckoutAddons('lease', 'basic', null, locale).map((addon) => addon.key);
    assert.ok(!offered.includes('bilingual_annex'), `${locale}: translation must not be sold as an add-on`);
    assert.deepEqual(normalizeCheckoutAddons(['bilingual_annex'], 'lease', 'basic', null, locale), [], `${locale}: server must not charge for the included translation`);
    assert.match(getLocalizedIncludedItems('lease', 'basic', null, locale)[0], locale === 'en' ? /complete english translation/i : /повний переклад/i);
  }
  // Czech-language buyers keep the optional paid add-on.
  assert.ok(getAvailableCheckoutAddons('lease', 'basic', null, 'cs').some((addon) => addon.key === 'bilingual_annex'));
  assert.equal(includesTranslationAnnex({ contractType: 'lease', lang: 'cs' }), false);
  assert.equal(includesTranslationAnnex({ contractType: 'lease', lang: 'cs', addOns: ['bilingual_annex'] }), true);
  assert.equal(includesTranslationAnnex({ contractType: 'gift', lang: 'en' }), false, 'no translation exists for gift contracts');

  const text = (await extractPdfText(await renderContractPdf({
    contractType: 'car_sale',
    tier: 'basic',
    lang: 'ua',
    sellerName: 'Seller Test',
    buyerName: 'Buyer Test',
    carMake: 'Škoda',
    carModel: 'Octavia',
    priceAmount: '150000',
  } as StoredContractData))).toLowerCase();
  assert.match(text, /пояснювальний\s+додаток\s+українською/i, 'UA buyer without add-on must still receive the translation annex');
}

async function testLeaseEnPdfTextContent() {
  const minimalLease: StoredContractData = {
    contractType: 'lease',
    tier: 'basic',
    lang: 'en',
    addOns: ['bilingual_annex'],
    landlordName: 'Landlord Test',
    tenantName: 'Tenant Test',
    flatAddress: 'Prague 1',
    rentAmount: '20000',
    startDate: '2026-06-01',
    handoverDate: '2026-06-01',
  };
  const pdf = await renderContractPdf(minimalLease);
  const text = await extractPdfText(pdf);
  const lower = text.toLowerCase();

  assert.match(lower, /nájemní|najemni|smluvn/i, 'Czech lease body expected');
  assert.match(lower, /explanatory\s+english\s+translation\s+annex/i);
  assert.match(lower, /not\s+a\s+certified\s+or\s+official\s+translation/i);
  assert.match(lower, /czech\s+wording\s+prevails/i);
  assert.match(lower, /i\. parties|landlord test/i);
  assert.match(lower, /vii\.\s+handover\s+of\s+the\s+flat\s+and\s+handover\s+protocol/i);
  // Without the handover-protocol add-on the Czech lease has no Annex No. 1, so the translation must not invent one.
  assert.ok(!/annex\s+no\.\s+1/i.test(lower), 'translation must not add an annex the Czech contract does not have');

  const forbidden = [
    'visa-ready',
    'accepted by foreign police',
    'guaranteed for authorities',
    'certified translation guaranteed',
    'immigration advice provided',
  ];
  for (const phrase of forbidden) {
    assert.ok(!lower.includes(phrase), `PDF contains forbidden phrase: ${phrase}`);
  }
}

async function testEmploymentEnPdfTextContent() {
  const data: StoredContractData = {
    contractType: 'employment',
    tier: 'basic',
    lang: 'en',
    addOns: ['bilingual_annex'],
    employerName: 'ACME s.r.o.',
    employerIco: '12345678',
    employerAddress: 'Prague',
    employeeName: 'Jane Worker',
    employeeBirth: '1990-01-01',
    employeeAddress: 'Brno',
    jobTitle: 'Developer',
    workPlace: 'Prague',
    startDate: '2026-06-01',
    salary: '50000',
    salaryType: 'monthly',
    employmentType: 'indefinite',
  };
  const pdf = await renderContractPdf(data);
  const lower = (await extractPdfText(pdf)).toLowerCase();
  assert.match(lower, /pracovní|zaměstnavatel|zákoník práce/i);
  assert.match(lower, /explanatory\s+english\s+translation\s+annex/i);
  assert.match(lower, /i\. parties|preamble/i);
  assert.match(lower, /employer: acme/i);
}

async function testDppUaPdfTextContent() {
  const data: StoredContractData = {
    contractType: 'dpp',
    tier: 'basic',
    lang: 'ua',
    addOns: ['bilingual_annex'],
    employerName: 'ACME s.r.o.',
    employerIco: '12345678',
    employerAddress: 'Praha',
    employeeName: 'Jan Brigádník',
    employeeBirth: '1995-05-05',
    employeeAddress: 'Brno',
    taskDescription: 'IT support',
    workPlace: 'Praha',
    estimatedHours: '80',
    totalRemuneration: '40000',
    remunerationType: 'fixed',
    durationType: 'fixed',
    startDate: '2026-06-01',
    endDate: '2026-12-31',
    contractDate: '2026-05-18',
  };
  const text = await extractPdfText(await renderContractPdf(data));
  const lower = text.toLowerCase();

  assert.match(lower, /dohoda|provedení práce/i);
  assert.match(text, /повний\s+пояснювальний\s+український\s+переклад/i);
  assert.match(text, /ПРЕАМБУЛА/);
  assert.match(text, /IV\. ВИНАГОРОДА ТА СПОСІБ ВИПЛАТИ/);
  assert.match(text, /переваг[ау]\s+має\s+чеське\s+формулювання/i);
  assert.match(text, /не\s+перевіряє,\s+чи\s+має\s+іноземець\s+право\s+працювати в чеській республіці/i);
  assert.match(lower, /neověřuje, zda má cizinec oprávnění pracovat/i);

  assert.ok(!/юридично обов.?язков/i.test(text), 'must not claim legally binding UA version');
  assert.ok(!/legally binding version/i.test(lower));
  assert.match(lower, /не офіційний і не засвідчений|не є засвідченим\s+чи\s+офіційним/);
  assert.ok(!/не повний переклад|огляд основних умов/i.test(lower), 'the DPP annex is a full translation, not an overview');

  assert.match(text, /40\s000/);
  assert.ok(!/40,000/.test(text), 'amounts must use Czech spacing, not comma thousands');
  assert.match(text, /0?1\.\s*0?6\.\s*2026/);
  assert.ok(!/\b1\/6\/2026\b/.test(text), 'dates must not use slash format in UA annex');
  assert.match(text, /робочого часу|відпочинку|розкладу змін/i);
}

/** Output-quality regressions found in the document audit (PDF + DOCX). */
async function testDocumentOutputQuality() {
  const lease: StoredContractData = {
    contractType: 'lease',
    tier: 'complete',
    landlordName: 'Jan Novák',
    tenantName: 'John Doe',
    propertyAddress: 'Veselá 8, Praha 2',
    rentAmount: '18000',
    paymentDay: '5',
    duration: 'fixed',
    endDate: '2027-05-31',
  };
  const docxText = async (data: StoredContractData) => {
    const files = unzipSync(new Uint8Array(await renderContractDocx(data)));
    return strFromU8(files['word/document.xml']).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
  };

  // DOCX: EN/UA buyers get the same complete translation as in the PDF.
  const docxEn = await docxText({ ...lease, lang: 'en' });
  assert.match(docxEn, /Explanatory English Translation Annex/);
  assert.match(docxEn, /I\. CONTRACTING PARTIES/);
  assert.match(docxEn, /XIV\. SIGNATURES/);
  const docxUa = await docxText({ ...lease, lang: 'ua' });
  assert.match(docxUa, /Пояснювальний додаток українською/);
  // DOCX summary shows readable values, never internal keys.
  const docxCs = await docxText({ ...lease, lang: 'cs' });
  assert.match(docxCs, /Rozšířený dokument/);
  assert.doesNotMatch(docxCs, / lease | complete | basic /);
  assert.doesNotMatch(docxCs, /Explanatory English/);

  // PDF: helper pages in the buyer's language, real checkboxes (no missing ☐ glyph).
  const pdfEn = await extractPdfText(await renderContractPdf({ ...lease, lang: 'en' }));
  assert.match(pdfEn, /SIGNING AND ARCHIVING GUIDE/);
  assert.match(pdfEn, /PRE-SIGNING CHECKLIST/);
  assert.doesNotMatch(pdfEn, /PRŮVODNÍ POKYNY K PODPISU|GUIDE TO THE CZECH APPENDIX PAGES/);
  assert.doesNotMatch(pdfEn, /starts on the next page/);
  const pdfUa = await extractPdfText(await renderContractPdf({ ...lease, lang: 'ua' }));
  assert.match(pdfUa, /КОНТРОЛЬНИЙ СПИСОК ПЕРЕД ПІДПИСАННЯМ/);
  const pdfCs = await extractPdfText(await renderContractPdf({ ...lease, lang: 'cs' }));
  assert.match(pdfCs, /KONTROLNÍ SEZNAM PŘED PODPISEM/);
  assert.ok(!pdfCs.includes('☐') && !pdfEn.includes('☐'), 'checklist must not rely on the ☐ glyph');

  // Optional dates never leave "dne neuvedeno" or a raw ISO date in a sentence.
  const sectionText = (data: StoredContractData) => buildContractSections(data).flatMap((section) => section.body).join('\n');
  const loan = sectionText({ contractType: 'loan', tier: 'basic', repaymentType: 'installments', installmentCount: '12', installmentAmount: '5000' });
  assert.match(loan, /počínaje kalendářním měsícem následujícím po předání peněžních prostředků/);
  assert.doesNotMatch(loan, /počínaje neuvedeno/);
  const debt = sectionText({ contractType: 'debt_acknowledgment', tier: 'basic', debtOrigin: 'invoice', repaymentType: 'installments', installmentCount: '3', installmentAmount: '1000', interestRate: '8' });
  assert.doesNotMatch(debt, /dne neuvedeno|č\. neuvedeno|počínaje neuvedeno/);
  const sublease = buildContractSections({ contractType: 'sublease', tier: 'complete', landlordConsent: 'yes', consentDate: '2026-03-01', mainLeaseDate: '2025-09-15' });
  const subleaseCs = sublease.flatMap((section) => section.body).join('\n');
  const subleaseEn = sublease.flatMap((section) => section.translations?.en?.body ?? []).join('\n');
  assert.match(subleaseCs, /udělen písemně dne 1\. 3\. 2026/);
  assert.doesNotMatch(subleaseCs, /2026-03-01|2025-09-15/);
  assert.match(subleaseEn, /granted in writing on 1 March 2026/);
  assert.match(subleaseEn, /lease agreement dated 15 September 2025/);
}

async function testPdfFallback() {
  const minimalLease: StoredContractData = {
    contractType: 'lease',
    tier: 'basic',
    lang: 'en',
    landlordName: 'Landlord',
    tenantName: 'Tenant',
    flatAddress: 'Praha',
    rentAmount: '20000',
    startDate: '2026-01-01',
  };
  const csPdf = await renderContractPdf({ ...minimalLease, lang: 'cs' });
  const enPdf = await renderContractPdf(minimalLease);
  const enText = (await extractPdfText(enPdf)).toLowerCase();
  assert.ok(enPdf.length > 1000, 'Expected generated English-aware lease PDF');
  // EN buyers get the complete translation in the price — no add-on needed.
  assert.match(enText, /czech\s+contract\s+with\s+a\s+complete\s+explanatory\s+english\s+translation/i);
  assert.match(enText, /explanatory\s+english\s+translation\s+annex/i);
  assert.ok(
    enPdf.length > csPdf.length + 4000,
    'EN lease PDF should be substantially larger than CS-only (Czech body + English translation annex)',
  );
  const csText = (await extractPdfText(csPdf)).toLowerCase();
  assert.doesNotMatch(csText, /explanatory\s+english\s+translation\s+annex/i, 'Czech buyers get the annex only as a paid add-on');

  const csPdfWithAnnex = await renderContractPdf({ ...minimalLease, lang: 'cs', addOns: ['bilingual_annex'], annexLanguage: 'en' });
  const csAnnexText = (await extractPdfText(csPdfWithAnnex)).toLowerCase();
  assert.match(csAnnexText, /explanatory\s+english\s+translation\s+annex/i);

  const garbageLang: StoredContractData = {
    ...minimalLease,
    lang: 'garbage',
  };
  const fallbackPdf = await renderContractPdf(garbageLang);
  assert.ok(fallbackPdf.length > 1000, 'Unknown language must fallback to cs without crashing');
}

async function main() {
  testLocalePropagation();
  testNoMisleadingBilingualMarketing();
  testSupportedBuilders();
  testCzechOnlyRelatedBuilderLinksAreDirectAndDisclosed();
  testUnsupportedContracts();
  testOrdersApiSecurity();
  testLegalCopy();
  testLegalAccuracyRegressions();
  testLeaseEnBuilderUi();
  testLeaseEnCheckoutItems();
  testLeaseUkCheckoutItems();
  testLeaseLocaleRegression();
  testUnsupportedContractFromEnLanding();
  testEmploymentEligibilityInBuilders();
  testLeaseEnglishContractSections();
  testExpatCapabilityDifferentiation();
  testExpatBuilderFormsLocalized();
  testExpatContractTranslationBuilders();
  testLeaseUkBuilderUi();
  testBuilderNoticeUkCopy();
  testUkLandingLocalizedCards();
  testSeoRentalLandingPage();
  testExpatSeoLandingPages();
  testCzechOnlyExpatBlogCtasAreDirectAndDisclosed();
  testExpatSeoAnalyticsWiring();
  testLocalizedBlogArticles();
  testE2eFlowStaticPaths();
  testLeasePreviewHelpers();
  testBilingualShowcaseSamples();
  await testTranslationIncludedForExpatBuyers();
  await testLeaseEnPdfTextContent();
  await testLeaseUkPdfTextContent();
  await testEmploymentEnPdfTextContent();
  await testDppUaPdfTextContent();
  await testPdfFallback();
  await testDocumentOutputQuality();
  testCzechBlogSitemapCoverage();
  console.log('i18n expat tests passed');
}

function testCzechBlogSitemapCoverage() {
  const urls = new Set(czechBlogSitemapEntries().map((entry) => entry.url));
  for (const article of CZECH_BLOG_ARTICLES) {
    const expected = `${SITE_URL}${article.href}`;
    assert.ok(urls.has(expected), `Sitemap missing Czech blog article: ${article.href}`);
  }
  assert.ok(urls.has(`${SITE_URL}/blog/dpp-vzor-zdarma-2026`), 'Sitemap must include dpp-vzor-zdarma-2026');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
