import type { Metadata } from 'next';
import Link from 'next/link';
import PortalShell, { PortalStack } from '@/app/components/portal/PortalShell';
import { jsonLdScript } from '@/lib/schemas';
import {
  GLOSSARY,
  GLOSSARY_CATEGORIES,
  type GlossaryCategory,
  type GlossaryEntry,
} from '@/lib/glossary';
import InformativeDisclaimer from '@/app/components/blog/InformativeDisclaimer';
import { DEFAULT_OG_IMAGE, SITE_URL } from '@/lib/seo/site';

const BASE_URL = SITE_URL;

export const metadata: Metadata = {
  title: 'Slovník právních pojmů 2026',
  description:
    'Slovník právních pojmů 2026 — nájem, koupě, dílo, DPP, plná moc a další. Stručná vysvětlení s odkazy na § občanského zákoníku a zákoníku práce.',
  alternates: { canonical: `${BASE_URL}/slovnik` },
  openGraph: {
    title: 'Slovník právních pojmů 2026',
    description:
      'Slovník pojmů ze smluvního práva s odkazy na § OZ a ZP. Aktuální k roku 2026.',
    url: `${BASE_URL}/slovnik`,
    type: 'website',
    images: [DEFAULT_OG_IMAGE],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Slovník právních pojmů 2026',
    description: 'Slovník pojmů ze smluvního práva s odkazy na občanský zákoník a zákoník práce.',
    images: ['/og-image.png'],
  },
};

const categoryOrder: GlossaryCategory[] = [
  'bydleni',
  'prace',
  'koupe-prodej',
  'zastoupeni',
  'finance',
  'obecne',
];

const definedTermSetSchema = {
  '@context': 'https://schema.org',
  '@type': 'DefinedTermSet',
  name: 'Slovník právních pojmů SmlouvaHned',
  url: `${BASE_URL}/slovnik`,
  inLanguage: 'cs',
  hasDefinedTerm: GLOSSARY.map((entry) => ({
    '@type': 'DefinedTerm',
    '@id': `${BASE_URL}/slovnik#${entry.slug}`,
    name: entry.term,
    ...(entry.aliases && entry.aliases.length > 0
      ? { alternateName: [...entry.aliases] }
      : {}),
    description: entry.definition,
    url: `${BASE_URL}/slovnik#${entry.slug}`,
    inDefinedTermSet: `${BASE_URL}/slovnik`,
  })),
};

function groupByCategory(entries: readonly GlossaryEntry[]) {
  const map = new Map<GlossaryCategory, GlossaryEntry[]>();
  for (const entry of entries) {
    if (!map.has(entry.category)) map.set(entry.category, []);
    map.get(entry.category)!.push(entry);
  }
  for (const [, arr] of map) {
    arr.sort((a, b) => a.term.localeCompare(b.term, 'cs'));
  }
  return map;
}

export default function SlovnikPage() {
  const grouped = groupByCategory(GLOSSARY);

  return (
    <PortalShell
      crumbs={[{ label: 'SmlouvaHned', href: '/' }, { label: 'Slovník pojmů', href: '/slovnik' }]}
      title="Slovník právních pojmů 2026"
      lead="Stručná vysvětlení pojmů, se kterými se setkáte ve smlouvách. U každého najdete citaci právního předpisu a odkaz na související průvodce."
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLdScript(definedTermSetSchema) }}
      />

      <PortalStack>
        <nav aria-label="Kategorie">
          <ul className="flex flex-wrap gap-x-8">
            {categoryOrder.map((cat) =>
              grouped.has(cat) ? (
                <li key={cat}>
                  <a href={`#kategorie-${cat}`} className="link-gold-elegant inline-flex min-h-11 items-center">
                    {GLOSSARY_CATEGORIES[cat]}
                  </a>
                </li>
              ) : null,
            )}
          </ul>
        </nav>

        {categoryOrder.map((cat) => {
          const entries = grouped.get(cat);
          if (!entries || entries.length === 0) return null;
          return (
            <section key={cat} id={`kategorie-${cat}`} className="scroll-mt-20" aria-labelledby={`heading-${cat}`}>
              <h2 id={`heading-${cat}`} className="site-heading-lg mb-7">{GLOSSARY_CATEGORIES[cat]}</h2>
              <dl className="rows">
                {entries.map((entry) => (
                  <div key={entry.slug} id={entry.slug} className="grid scroll-mt-20 gap-x-10 gap-y-2 py-6 lg:grid-cols-[minmax(0,19rem)_minmax(0,1fr)]">
                    <dt>
                      <a href={`#${entry.slug}`} className="-my-3 inline-block py-3 text-[1.0625rem] font-medium leading-snug text-cream transition-colors hover:text-gold-light">
                        {entry.term}
                      </a>
                      {entry.aliases && entry.aliases.length > 0 ? (
                        <span className="mt-1 block text-sm leading-relaxed text-sand-dim">také: {entry.aliases.join(', ')}</span>
                      ) : null}
                    </dt>
                    <dd className="max-w-[65ch] text-base leading-relaxed text-sand">
                      <p>{entry.definition}</p>
                      {entry.legalReference ? (
                        <p className="mt-2 text-sm text-sand-dim">Právní úprava: {entry.legalReference}</p>
                      ) : null}
                      {entry.relatedHref ? (
                        <Link href={entry.relatedHref} className="link-gold-elegant mt-1 inline-flex min-h-11 items-center">
                          {entry.relatedLabel ?? 'Související obsah'}
                        </Link>
                      ) : null}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>
          );
        })}

        <section aria-labelledby="glossary-next-title">
          <h2 id="glossary-next-title" className="site-heading-lg">Potřebujete konkrétní dokument?</h2>
          <p className="mt-3 max-w-[60ch] text-base leading-relaxed text-sand">
            Vyberte si typ smlouvy a vyplňte formulář. Hotové PDF získáte ihned.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-x-7 gap-y-3">
            <Link href="/" className="site-button-primary">Vybrat dokument</Link>
            <Link href="/blog" className="link-gold-elegant inline-flex min-h-11 items-center">Číst průvodce</Link>
          </div>
        </section>

        <InformativeDisclaimer />
      </PortalStack>
    </PortalShell>
  );
}
