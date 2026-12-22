import Link from 'next/link';
import type { ReactNode } from 'react';
import { breadcrumbSchema, jsonLdScript, type BreadcrumbItem } from '@/lib/schemas';

export type PortalCrumb = BreadcrumbItem;

type PortalShellProps = {
  crumbs: readonly PortalCrumb[];
  title: string;
  lead?: ReactNode;
  /** Krátký údaj v řádku s daty, například „Checklist zdarma“. */
  note?: string;
  /** ISO datum — zobrazí se jako „Aktualizováno“. */
  updatedAt?: string;
  /** ISO datum — zobrazí se jako „Právní stav ověřen“. */
  verifiedAt?: string;
  /** Hlavní akce stránky pod úvodním textem. */
  action?: ReactNode;
  aside?: ReactNode;
  children: ReactNode;
  /** Šířka obsahu — články jsou užší než rozcestníky. */
  width?: 'narrow' | 'wide';
  /** Vypne BreadcrumbList v JSON-LD, drobečky zůstanou vidět. */
  crumbSchema?: boolean;
};

export function formatIsoDateCz(value: string | undefined | null): string {
  if (!value) return '';
  const [year, month, day] = value.split('-').map(Number);
  if (!year || !month || !day) return value;
  return `${day}. ${month}. ${year}`;
}

/**
 * Společný obal portálových stránek (situace, nástroje, radar, články).
 * Server komponenta: breadcrumbs + JSON-LD, hlavička s datem aktualizace
 * a ověření právního stavu, obsah a volitelný postranní panel.
 */
export default function PortalShell({
  crumbs,
  title,
  lead,
  note,
  updatedAt,
  verifiedAt,
  action,
  aside,
  children,
  width = 'wide',
  crumbSchema = true,
}: PortalShellProps) {
  const maxWidth = width === 'narrow' ? 'max-w-[46rem]' : '';
  return (
    <main className="site-page">
      {crumbSchema ? (
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumbSchema([...crumbs])) }} />
      ) : null}
      <div className="site-frame pb-20 pt-6 md:pb-28 md:pt-10">
        <div className={maxWidth}>
        <nav className="mb-6 text-sm text-sand-dim md:mb-10 print:hidden" aria-label="Drobečková navigace">
          <ol className="flex flex-wrap items-center gap-x-2">
            {crumbs.map((crumb, index) => {
              const last = index === crumbs.length - 1;
              return (
                <li key={crumb.href} className="flex items-center gap-2">
                  {last ? (
                    <span aria-current="page">{crumb.label}</span>
                  ) : (
                    <Link href={crumb.href} className="inline-flex min-h-11 items-center transition-colors hover:text-gold-light">{crumb.label}</Link>
                  )}
                  {!last ? <span aria-hidden="true">›</span> : null}
                </li>
              );
            })}
          </ol>
        </nav>

        <header className="mb-14 max-w-[51rem] md:mb-20">
          <h1 className="text-[2rem] leading-[1.15] md:text-[2.75rem]">{title}</h1>
          {lead ? <div className="mt-5 max-w-[60ch] text-pretty text-lg leading-relaxed text-sand">{lead}</div> : null}
          {action ? <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">{action}</div> : null}
          {note || updatedAt || verifiedAt ? (
            <dl className="mt-6 flex flex-wrap gap-x-6 gap-y-1 text-sm text-sand-dim">
              {note ? (
                <div>
                  <dt className="sr-only">Typ stránky</dt>
                  <dd>{note}</dd>
                </div>
              ) : null}
              {updatedAt ? (
                <div className="flex gap-1">
                  <dt>Aktualizováno:</dt>
                  <dd><time dateTime={updatedAt}>{formatIsoDateCz(updatedAt)}</time></dd>
                </div>
              ) : null}
              {verifiedAt ? (
                <div className="flex gap-1">
                  <dt>Právní stav ověřen:</dt>
                  <dd><time dateTime={verifiedAt}>{formatIsoDateCz(verifiedAt)}</time></dd>
                </div>
              ) : null}
            </dl>
          ) : null}
        </header>

        {aside ? (
          <div className="grid gap-16 lg:grid-cols-[minmax(0,1fr)_260px]">
            <div className="min-w-0">{children}</div>
            <aside className="space-y-10 lg:sticky lg:top-10 lg:self-start">{aside}</aside>
          </div>
        ) : (
          children
        )}
        </div>
      </div>
    </main>
  );
}

/** Svislý rytmus mezi sekcemi rozcestníku. */
export function PortalStack({ children }: { children: ReactNode }) {
  return <div className="space-y-[4.5rem] md:space-y-28">{children}</div>;
}

export function PortalSection({
  id,
  title,
  lead,
  children,
  className = '',
}: {
  id?: string;
  title: string;
  lead?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section id={id} className={`scroll-mt-20 ${className}`} aria-labelledby={id ? `${id}-title` : undefined}>
      <h2 id={id ? `${id}-title` : undefined} className="site-heading-lg">{title}</h2>
      {lead ? <p className="mt-3 max-w-[65ch] text-base leading-relaxed text-sand">{lead}</p> : null}
      <div className="mt-7">{children}</div>
    </section>
  );
}

/** Řádek seznamu `rows`: název, vysvětlení a krátký údaj. Celý řádek je odkaz. */
export function PortalRow({
  href,
  title,
  description,
  meta,
}: {
  href: string;
  title: string;
  description?: string;
  meta?: string;
}) {
  return (
    <li>
      <Link
        href={href}
        className="group grid gap-x-10 gap-y-1 py-5 lg:grid-cols-[minmax(0,19rem)_minmax(0,1fr)_auto] lg:items-baseline"
      >
        <span className="text-[1.0625rem] font-medium leading-snug text-cream transition-colors group-hover:text-gold-light">{title}</span>
        {description ? <span className="max-w-[65ch] text-base leading-relaxed text-sand">{description}</span> : <span className="hidden lg:block" />}
        {meta ? <span className="text-sm text-sand-dim lg:text-right">{meta}</span> : null}
      </Link>
    </li>
  );
}

export function LinkList({
  items,
  eyebrow,
}: {
  items: readonly { href: string; label: string; note?: string }[];
  eyebrow?: string;
}) {
  if (items.length === 0) return null;
  return (
    <div>
      {eyebrow ? <p className="mb-2 text-sm text-sand-dim">{eyebrow}</p> : null}
      <ul className="rows">
        {items.map((item) => (
          <li key={item.href + item.label}>
            <Link href={item.href} className="flex min-h-12 flex-wrap items-center gap-x-3 py-2.5 text-base leading-snug text-cream transition-colors hover:text-gold-light">
              {item.label}
              {item.note ? <span className="text-sm text-sand-dim">{item.note}</span> : null}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Otázky a odpovědi jako rozbalovací řádky; text zůstává v HTML. */
export function FaqFolds({ items }: { items: readonly { question: string; answer: string }[] }) {
  return (
    <div>
      {items.map((item) => (
        <details key={item.question} className="fold">
          <summary><span className="fold__title">{item.question}</span></summary>
          <div className="fold__body"><p className="max-w-[65ch] text-base leading-relaxed text-sand">{item.answer}</p></div>
        </details>
      ))}
    </div>
  );
}

export function OfficialSourceList({ sources }: { sources: readonly { label: string; href: string }[] }) {
  if (sources.length === 0) return null;
  return (
    <section aria-labelledby="official-sources-heading">
      <h2 id="official-sources-heading" className="text-xl">Oficiální zdroje</h2>
      <p className="mt-2 max-w-[65ch] text-sm leading-relaxed text-sand-dim">Pravidla se mění. Před konkrétním krokem zkontrolujte aktuální znění.</p>
      <ul className="mt-3">
        {sources.map((source) => (
          <li key={source.href}>
            <a href={source.href} target="_blank" rel="noopener noreferrer" className="link-gold-elegant inline-flex min-h-11 items-center py-1.5 text-base leading-snug">
              {source.label}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function PortalDisclaimer({ className = '' }: { className?: string }) {
  return (
    <aside className={`border-t border-gold/15 pt-6 ${className}`} aria-label="Právní upozornění">
      <p className="max-w-[75ch] text-sm leading-relaxed text-sand-dim">
        <strong className="font-medium text-sand">Informativní obsah.</strong> SmlouvaHned je softwarový nástroj pro tvorbu
        standardizovaných dokumentů. Není advokátní kanceláří a neposkytuje právní poradenství ve smyslu zákona
        č. 85/1996 Sb. Pro nestandardní, sporné nebo hodnotově významné situace doporučujeme konzultaci s advokátem
        (seznam na{' '}
        <a href="https://www.cak.cz" target="_blank" rel="noopener noreferrer" className="link-gold-elegant">cak.cz</a>).
      </p>
    </aside>
  );
}

export function EscalationNotice({ text }: { text: string }) {
  return (
    <div className="rounded-2xl border border-gold/35 p-6" role="note">
      <p className="text-base font-semibold text-cream">Kdy zvážit individuální posouzení</p>
      <p className="mt-2 max-w-[65ch] text-base leading-relaxed text-sand">{text}</p>
    </div>
  );
}
