import { CZECH_SEO_LANDING_BY_CONTRACT, SLUG_BY_CONTRACT } from '@/lib/i18n/expat-routes';
import { localeHomePath, type Locale } from '@/lib/i18n/locales';
import { EXPAT_CONTRACT_ROUTES, EXPAT_CONTRACT_TYPES } from '@/lib/locale';

export type LanguageAlternates = Record<Locale, string>;

const HOME: LanguageAlternates = {
  cs: localeHomePath('cs'),
  en: localeHomePath('en'),
  ua: localeHomePath('ua'),
};

function buildTable(): Map<string, LanguageAlternates> {
  const table = new Map<string, LanguageAlternates>();
  const add = (alternates: LanguageAlternates) => {
    for (const path of Object.values(alternates)) table.set(path, alternates);
  };
  for (const contract of EXPAT_CONTRACT_TYPES) {
    const slug = SLUG_BY_CONTRACT[contract];
    add({ cs: CZECH_SEO_LANDING_BY_CONTRACT[contract], en: `/en/${slug}`, ua: `/ua/${slug}` });
  }
  // Formulář má přednost: z /najem se přepíná na tentýž formulář v jiném jazyce.
  for (const path of [
    ...EXPAT_CONTRACT_TYPES.map((contract) => EXPAT_CONTRACT_ROUTES[contract]),
    '/zakaznicka-zona',
  ]) {
    table.set(path, { cs: path, en: `${path}?lang=en`, ua: `${path}?lang=ua` });
  }
  add({ cs: '/obchodni-podminky', en: '/en/terms', ua: '/ua/terms' });
  add({ cs: '/gdpr', en: '/en/privacy', ua: '/ua/privacy' });
  return table;
}

const TABLE = buildTable();

/**
 * Kam vede přepnutí jazyka z dané stránky: na její skutečný protějšek,
 * a jen když žádný není, na úvod v daném jazyce.
 */
export function getLanguageAlternates(pathname: string | null | undefined): LanguageAlternates {
  const path = (pathname ?? '').split(/[?#]/, 1)[0].replace(/\/+$/, '') || '/';
  const article = path.match(/^(\/blog\/expat\/.+-guide)-(?:en|ua)$/);
  if (article) return { cs: '/blog', en: `${article[1]}-en`, ua: `${article[1]}-ua` };
  return TABLE.get(path) ?? HOME;
}
