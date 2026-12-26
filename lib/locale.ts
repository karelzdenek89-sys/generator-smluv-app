import type { ContractType } from './contracts';
import { EMPLOYMENT_WORK_ELIGIBILITY_NOTICE_EN } from '@/lib/i18n/safety-copy';
import {
  EXPAT_CONTRACT_CAPABILITY,
  FALLBACK_UI_NOTICE_BY_LOCALE,
  UNSUPPORTED_FORM_NOTICE_BY_LOCALE,
  getLocalizedBuilderCopy,
  type BuilderCopy,
} from '@/lib/i18n/expat-locale-copy';

/** TODO: show on /pracovni and /dpp when locale !== cs (employment + DPP builders). */
export const EMPLOYMENT_WORK_ELIGIBILITY_NOTICE = EMPLOYMENT_WORK_ELIGIBILITY_NOTICE_EN;

export type AppLocale = 'cs' | 'en' | 'ua';

export type BuilderSearchParams = {
  lang?: string | string[];
};

export const VALID_LOCALE_INPUTS = ['cs', 'en', 'ua', 'ukr', 'uk'] as const;
export const APP_LOCALES: AppLocale[] = ['cs', 'en', 'ua'];

export const EXPAT_CONTRACT_TYPES = [
  'lease',
  'sublease',
  'employment',
  'dpp',
  'power_of_attorney',
  'car_sale',
] as const satisfies readonly ContractType[];

export type ExpatContractType = (typeof EXPAT_CONTRACT_TYPES)[number];

/** @deprecated Use EXPAT_CONTRACT_CAPABILITY[locale] or getExpatContractCapability(). */
export const EXPAT_CONTRACT_EN_CAPABILITY = EXPAT_CONTRACT_CAPABILITY.en;

export { EXPAT_CONTRACT_CAPABILITY, getExpatContractCapability } from '@/lib/i18n/expat-locale-copy';

export const EXPAT_CONTRACT_ROUTES: Record<ContractType, string> = {
  lease: '/najem',
  sublease: '/podnajem',
  employment: '/pracovni',
  dpp: '/dpp',
  power_of_attorney: '/plna-moc',
  car_sale: '/auto',
  gift: '/darovaci',
  work_contract: '/smlouva-o-dilo',
  loan: '/pujcka',
  nda: '/nda',
  general_sale: '/kupni',
  service: '/sluzby',
  debt_acknowledgment: '/uznani-dluhu',
  cooperation: '/spoluprace',
};

/**
 * Browser-only locale for the six builders that have complete EN/UA guidance.
 * The URL is the only authority: persisted preferences must not translate
 * isolated client blocks on an otherwise Czech page.
 */
export function readBuilderLocaleFromBrowser(): AppLocale {
  if (typeof window === 'undefined') return 'cs';
  const contractType = getContractTypeByPath(window.location.pathname);
  if (!contractType || !isExpatContract(contractType)) return 'cs';

  const params = new URLSearchParams(window.location.search);
  const queryLocale = params.get('lang');
  return isSupportedLocaleInput(queryLocale) ? normalizeLocale(queryLocale) : 'cs';
}

export const LOCALIZED_QUERY_PATHS = [
  ...EXPAT_CONTRACT_TYPES.map((contractType) => EXPAT_CONTRACT_ROUTES[contractType]),
  '/success',
  '/stahnout',
  '/zakaznicka-zona',
];

/** Jazyk z ?lang= na stránkách, které ho podporují (formuláře i stránky po nákupu). */
export function readQueryLocaleFromBrowser(): 'en' | 'ua' | null {
  if (typeof window === 'undefined') return null;
  if (!LOCALIZED_QUERY_PATHS.includes(window.location.pathname.replace(/\/$/, ''))) return null;
  const locale = normalizeLocale(new URLSearchParams(window.location.search).get('lang'));
  return locale === 'cs' ? null : locale;
}

export function getBuilderLocaleFromSearchParams(searchParams: BuilderSearchParams): AppLocale {
  const raw = Array.isArray(searchParams.lang) ? searchParams.lang[0] : searchParams.lang;
  return isSupportedLocaleInput(raw) ? normalizeLocale(raw) : 'cs';
}

export function normalizeLocale(value: unknown): AppLocale {
  const raw = String(value ?? '').trim().toLowerCase();
  if (raw === 'ukr' || raw === 'uk') return 'ua';
  if (raw === 'vn' || raw === 'vi') return 'cs';
  return APP_LOCALES.includes(raw as AppLocale) ? (raw as AppLocale) : 'cs';
}

export function isSupportedLocaleInput(value: unknown): boolean {
  const raw = String(value ?? '').trim().toLowerCase();
  return (VALID_LOCALE_INPUTS as readonly string[]).includes(raw);
}

export function isExpatContract(contractType: ContractType): contractType is ExpatContractType {
  return (EXPAT_CONTRACT_TYPES as readonly ContractType[]).includes(contractType);
}

/**
 * Carries locale across the localized builders and the document recovery page.
 * Other routes retain their existing URLs.
 */
export function withLocale(href: string, locale: AppLocale): string {
  if (locale === 'cs') return href;
  if (href === '/') return `/${getPublicLocalePath(locale)}`;
  const [pathWithQuery, fragment] = href.split('#', 2);
  const path = pathWithQuery.split('?', 1)[0].replace(/\/$/, '') || '/';
  const contractType = getContractTypeByPath(path);
  if (path !== '/zakaznicka-zona' && (!contractType || !isExpatContract(contractType))) return href;
  const separator = pathWithQuery.includes('?') ? '&' : '?';
  const localized = `${pathWithQuery}${separator}lang=${locale}`;
  return fragment ? `${localized}#${fragment}` : localized;
}

/**
 * Resolves the locale encoded in a public pathname. Expat articles live under
 * one shared /blog/expat route, so their locale is carried by the final slug
 * suffix rather than by the first path segment.
 */
export function getLocaleFromPathname(pathname: string | null | undefined, fallback: AppLocale = 'cs'): AppLocale {
  const path = (pathname ?? '').split(/[?#]/, 1)[0].replace(/\/+$/, '') || '/';
  const firstSegment = path.split('/')[1] ?? '';
  if (firstSegment === 'en' || firstSegment === 'ua') return firstSegment;
  if (/^\/blog\/expat\/[a-z0-9-]+-ua$/.test(path)) return 'ua';
  if (/^\/blog\/expat\/[a-z0-9-]+-en$/.test(path)) return 'en';
  return fallback;
}

export function getPublicLocalePath(locale: AppLocale): string {
  return locale;
}

export function getContractTypeByPath(pathname: string | null | undefined): ContractType | null {
  const path = (pathname ?? '').split('?')[0].replace(/\/$/, '') || '/';
  const entry = Object.entries(EXPAT_CONTRACT_ROUTES).find(([, route]) => route === path);
  return entry ? (entry[0] as ContractType) : null;
}

export const LEGAL_NOTICE: Record<AppLocale, string> = {
  cs: 'Smlouva bude vygenerována primárně v češtině. Překlad slouží pouze pro lepší porozumění, není úřední ani ověřený. V případě rozporu má přednost české znění. SmlouvaHned není advokátní kancelář a neposkytuje právní ani imigrační poradenství.',
  en: 'Your contract is generated in Czech. For the six supported contracts, the PDF also contains a complete English translation of every article, included in the price. The translation is explanatory, not certified or official. In case of discrepancy, the Czech wording prevails. SmlouvaHned is not a law firm and does not provide legal or immigration advice.',
  ua: 'Договір формується чеською мовою. Для шести підтримуваних договорів PDF містить також повний український переклад кожної статті, включено в ціну. Переклад пояснювальний і не є засвідченим чи офіційним. У разі розбіжностей перевага має чеське формулювання. SmlouvaHned не є юридичною фірмою і не надає юридичних чи імміграційних консультацій.',
};

export const EN_LEGAL_KEY_TERMS = [
  'not legal advice',
  'not immigration advice',
  'not certified or official translation',
  'Czech wording prevails',
];

export const UNSUPPORTED_FORM_NOTICE = UNSUPPORTED_FORM_NOTICE_BY_LOCALE.en;
export const FALLBACK_ENGLISH_UI_NOTICE = FALLBACK_UI_NOTICE_BY_LOCALE.en;

export type { BuilderCopy } from '@/lib/i18n/expat-locale-copy';

export function getBuilderCopy(contractType: ContractType, locale: AppLocale): BuilderCopy | null {
  if (locale === 'cs' || !isExpatContract(contractType)) return null;
  return getLocalizedBuilderCopy(contractType, locale);
}

export function getUnsupportedFormNotice(locale: AppLocale): string {
  if (locale === 'cs') return UNSUPPORTED_FORM_NOTICE_BY_LOCALE.en;
  return UNSUPPORTED_FORM_NOTICE_BY_LOCALE[locale];
}

export function getFallbackUiNotice(locale: AppLocale): string {
  if (locale === 'cs') return FALLBACK_UI_NOTICE_BY_LOCALE.en;
  return FALLBACK_UI_NOTICE_BY_LOCALE[locale];
}
