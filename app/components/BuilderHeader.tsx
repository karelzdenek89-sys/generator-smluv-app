'use client';

import Link from 'next/link';
import type { AppLocale } from '@/lib/locale';

/**
 * Jediná hlavička formulářů napříč všemi 14 buildery.
 *
 * Do 17. 9. 2026 měl každý builder vlastní <header> — pět různých variant,
 * tři různá pozadí a v české verzi druhé sticky logo pod globálním
 * SiteHeaderem (obě `top: 0`, takže se po odscrollování překrývaly).
 *
 * Pravidlo: značku nese vždy právě jedna hlavička.
 *  - čeština → SiteHeader je na stránce, tady stačí tenký kontextový pruh
 *    bez loga a bez `sticky`;
 *  - en/ua → SiteHeader je skrytý (globals.css, `[data-localized-builder-shell]`),
 *    takže hlavička builderu značku a cestu zpět nese sama.
 */

const COPY: Record<AppLocale, { back: string }> = {
  cs: { back: 'Zpět na dokumenty' },
  en: { back: 'Back to documents' },
  ua: { back: 'Назад до документів' },
};

export type BuilderHeaderProps = {
  /** Název dokumentu, ideálně i s odkazem na paragraf. */
  docType: string;
  /** Locale builderu; české buildery ho nemusí předávat. */
  locale?: AppLocale;
  /** Doplňková informace vpravo (cena, stav). */
  badge?: string;
  /** Drobná poznámka uprostřed, skrytá na mobilu. */
  note?: string;
  /** Lokalizovaný název značky pro en/ua variantu. */
  brand?: string;
};

export default function BuilderHeader({
  docType,
  locale = 'cs',
  badge,
  note,
  brand,
}: BuilderHeaderProps) {
  const copy = COPY[locale] ?? COPY.cs;
  const isForeign = locale === 'en' || locale === 'ua';
  const backHref = isForeign ? (locale === 'ua' ? '/ua' : '/en') : '/#smlouvy';

  if (isForeign) {
    return (
      <header className="contract-builder-header" data-builder-header="branded">
        <div className="site-frame flex h-16 items-center justify-between gap-4">
          <Link href={backHref} className="flex min-h-11 min-w-0 flex-col justify-center">
            <span className="font-[family-name:var(--font-display-stack)] text-xl leading-tight text-gold">{brand ?? 'SmlouvaHned'}</span>
            <span className="truncate text-xs text-sand-dim">{docType}</span>
          </Link>

          <div className="flex shrink-0 items-center gap-5 text-sm">
            {badge ? <span className="hidden text-sand-dim sm:inline">{badge}</span> : null}
            <Link href={backHref} className="flex min-h-11 items-center text-sand transition-colors hover:text-cream">
              {copy.back}
            </Link>
          </div>
        </div>
      </header>
    );
  }

  return (
    <div className="builder-context-bar" data-builder-header="context">
      <div className="site-frame flex flex-wrap items-center justify-between gap-x-6 text-sm">
        <div className="flex min-w-0 items-center gap-4">
          <span className="truncate text-sand">{docType}</span>
          {note ? <span className="hidden text-sand-dim md:inline">{note}</span> : null}
        </div>
        <div className="flex flex-wrap items-center gap-x-5">
          {badge ? <span className="text-sand-dim">{badge}</span> : null}
          <Link href={backHref} prefetch={false} className="flex min-h-11 items-center text-sand transition-colors hover:text-cream">
            {copy.back}
          </Link>
        </div>
      </div>
    </div>
  );
}
