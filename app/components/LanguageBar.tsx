'use client';

import { usePathname } from 'next/navigation';
import { ALL_LOCALES, LOCALE_META } from '@/lib/i18n/locales';
import { getLanguageAlternates } from '@/lib/i18n/language-alternates';
import type { AppLocale } from '@/lib/locale';

const LABEL: Record<AppLocale, string> = { cs: 'Jazyk', en: 'Language', ua: 'Мова' };

/**
 * Přepínač jazyka na anglických a ukrajinských stránkách, kde není český panel.
 * Záměrně obyčejné <a>: jazyk formulářů se čte z adresy při načtení stránky.
 */
export default function LanguageBar({ locale }: { locale: AppLocale }) {
  const alternates = getLanguageAlternates(usePathname());
  return (
    <nav aria-label={LABEL[locale]} data-language-bar className="border-b border-[var(--line)]">
      <ul className="site-frame flex flex-wrap justify-end gap-x-6 text-sm">
        {ALL_LOCALES.map((target) => (
          <li key={target}>
            <a
              href={alternates[target]}
              hrefLang={LOCALE_META[target].htmlLang}
              lang={LOCALE_META[target].htmlLang}
              aria-current={target === locale ? 'true' : undefined}
              className="inline-flex min-h-11 items-center text-sand-dim transition-colors hover:text-cream aria-[current=true]:text-cream aria-[current=true]:underline aria-[current=true]:decoration-gold aria-[current=true]:underline-offset-8"
            >
              {LOCALE_META[target].nativeName}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
