import Link from 'next/link';
import type { ReactNode } from 'react';

/**
 * Jeden čtecí sloupec pro právní texty (obchodní podmínky, ochrana údajů)
 * ve všech jazycích. Bez karet; oddíly drží nadpis a prázdný prostor.
 */

export const legalSection = 'scroll-mt-16 pt-12 lg:scroll-mt-0';
export const legalHeading = 'text-xl';
export const legalNote = 'text-sm text-sand-dim';
export const legalRow = 'flex items-baseline justify-between gap-6 py-3 [&>*]:min-w-0';

export type LegalTocItem = { id: string; label: string };

export default function LegalLayout({
  title,
  version,
  tocLabel,
  toc,
  intro,
  footerText,
  homeHref,
  homeLabel,
  showBrand = false,
  children,
}: {
  title: string;
  version: string;
  tocLabel: string;
  toc: readonly LegalTocItem[];
  intro?: ReactNode;
  footerText: string;
  homeHref: string;
  homeLabel: string;
  /** Cizojazyčné právní stránky nemají hlavičku webu, potřebují vlastní cestu domů. */
  showBrand?: boolean;
  children: ReactNode;
}) {
  return (
    <main className="site-page py-12 sm:py-20">
      <div className="site-frame">
        <div className="max-w-[42rem]">
          {showBrand ? (
            <Link
              href={homeHref}
              className="mb-10 inline-flex min-h-11 items-center text-[1.375rem] text-gold transition-colors hover:text-gold-light [font-family:var(--font-display-stack)]"
            >
              SmlouvaHned
            </Link>
          ) : null}
          <h1 className="site-heading-xl">{title}</h1>
          <p className="mt-4 text-sm tabular-nums text-sand-dim">{version}</p>
          {intro}

          <details className="fold mt-8">
            <summary>
              <span className="fold__title">{tocLabel}</span>
            </summary>
            <ul className="fold__body">
              {toc.map((item) => (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    className="flex min-h-11 items-center py-2 text-base text-sand transition-colors hover:text-gold-light"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </details>

          <div className="text-base leading-[1.7] text-sand break-words [&_p]:mt-4 [&_strong]:font-semibold [&_strong]:text-cream">
            {children}
          </div>

          <div className="mt-16 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-[var(--line)] pt-6">
            <p className="text-sm text-sand-dim">{footerText}</p>
            <Link href={homeHref} className="link-gold-elegant inline-flex min-h-11 items-center">
              {homeLabel}
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
