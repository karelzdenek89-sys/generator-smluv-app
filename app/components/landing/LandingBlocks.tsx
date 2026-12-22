import type { ReactNode } from 'react';

/**
 * Společná skladba vstupních stránek k dokumentům (GuideLandingPage,
 * DocumentLandingPage, cizojazyčné SEO stránky): úvod s jednou akcí a cenou,
 * pak otevřené sekce s vlasovými linkami. Jen rozvržení — odkazy, měření
 * a JSON-LD dodává stránka. Levá hrana je společná s patičkou (`site-frame`).
 */

export const landingLinkClass = 'link-gold-elegant inline-flex min-h-11 items-center text-sm';

export function LandingContainer({ children }: { children: ReactNode }) {
  return <div className="site-frame pt-4 md:pt-8"><div className="max-w-5xl">{children}</div></div>;
}

export function LandingBreadcrumb({ current, children }: { current: string; children: ReactNode }) {
  return (
    <nav aria-label="Breadcrumb" className="flex min-h-11 flex-wrap items-center gap-x-2 text-sm text-sand-dim [&_a]:inline-flex [&_a]:min-h-11 [&_a]:items-center [&_a:hover]:text-cream">
      {children}
      <span aria-hidden="true">›</span>
      <span aria-current="page" className="text-sand">{current}</span>
    </nav>
  );
}

export function LandingHero({
  title,
  accent,
  lead,
  price,
  note,
  aside,
  children,
}: {
  title: string;
  /** Druhý řádek nadpisu, stejné provedení jako první. */
  accent?: string;
  lead: ReactNode;
  price?: ReactNode;
  note?: ReactNode;
  /** Krátký výčet vedle úvodu (na mobilu pod ním). */
  aside?: ReactNode;
  /** Hlavní akce, případně jeden vedlejší odkaz. */
  children: ReactNode;
}) {
  return (
    <header className="pt-8 md:pt-12">
      <h1 className="max-w-[28ch] text-[clamp(2rem,1.45rem+2.3vw,3rem)] leading-[1.14]">
        {title}
        {accent ? <span className="block">{` ${accent}`}</span> : null}
      </h1>
      <div className={`mt-6 ${aside ? 'grid gap-12 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:gap-16' : ''}`}>
        <div>
          <p className="site-body-lg max-w-[58ch]">{lead}</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">{children}</div>
          {price ? <p className="mt-5 text-sm text-sand">{price}</p> : null}
          {note ? (
            <p className={`${price ? 'mt-2' : 'mt-5'} max-w-[60ch] text-sm leading-relaxed text-sand-dim`}>{note}</p>
          ) : null}
        </div>
        {aside ? <div>{aside}</div> : null}
      </div>
    </header>
  );
}

export function LandingSection({
  title,
  lead,
  id,
  className = '',
  children,
}: {
  title: string;
  lead?: ReactNode;
  id?: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <section id={id} className={`pt-16 md:pt-24 ${className}`}>
      <h2 className="site-heading-lg max-w-[28ch]">{title}</h2>
      {lead ? <p className="mt-4 max-w-[65ch] leading-relaxed">{lead}</p> : null}
      <div className="mt-8">{children}</div>
    </section>
  );
}

/** Pojem a vysvětlení na jednom řádku; na mobilu pod sebou. */
export function LandingRows({ items }: { items: readonly { title: string; text: string }[] }) {
  return (
    <ul className="rows">
      {items.map((item) => (
        <li key={item.title} className="grid gap-x-10 gap-y-1 py-5 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
          <h3 className="text-base leading-relaxed">{item.title}</h3>
          <p className="max-w-[65ch] leading-relaxed">{item.text}</p>
        </li>
      ))}
    </ul>
  );
}

/** Krátké položky bez vysvětlení; od tabletu ve dvou sloupcích. */
export function LandingList({ items, columns = 2 }: { items: readonly string[]; columns?: 1 | 2 }) {
  return (
    <ul className={columns === 2 ? 'grid gap-x-12 border-b border-[var(--line)] md:grid-cols-2' : 'rows'}>
      {items.map((item) => (
        <li key={item} className="border-t border-[var(--line)] py-3.5 leading-relaxed">{item}</li>
      ))}
    </ul>
  );
}

export function LandingFaq({ items }: { items: readonly { q: string; a: string }[] }) {
  return (
    <div>
      {items.map((item) => (
        <details key={item.q} className="fold">
          <summary><span className="fold__title">{item.q}</span></summary>
          <div className="fold__body"><p className="max-w-[68ch] leading-relaxed">{item.a}</p></div>
        </details>
      ))}
    </div>
  );
}
