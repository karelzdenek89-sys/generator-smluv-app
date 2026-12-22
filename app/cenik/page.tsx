import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';
import PortalShell, { PortalSection, PortalStack } from '@/app/components/portal/PortalShell';
import { BASIC_ARCHIVE_DAYS, COMPLETE_ARCHIVE_DAYS, PRICING_TIERS } from '@/lib/pricing';
import { getAvailableThematicPackages } from '@/lib/packages';
import { CHECKOUT_ADDONS } from '@/lib/checkout-addons';
import { getMonetizationPolicy } from '@/lib/monetization-policy';
import { isFeatureEnabled } from '@/lib/feature-flags';
import { CASE_DOCUMENT_PRICE_LABEL } from '@/lib/cases/documents';
import { SELLER_IDENTIFICATION } from '@/lib/legal/seller';
import { SITE_URL } from '@/lib/seo/site';

/**
 * Jediný veřejný ceník. Všechny částky se čtou z konfigurace, ze které počítá
 * i pokladna (lib/pricing, lib/packages, lib/checkout-addons), takže se ceník
 * nemůže rozejít s tím, co zákazník skutečně zaplatí.
 */

const canonicalUrl = `${SITE_URL}/cenik`;
const FREE_BASIC_DPP = getMonetizationPolicy('dpp', 'cs').mode === 'free_experiment';

export const metadata: Metadata = {
  title: 'Ceník smluv a balíčků 2026',
  description:
    'Všechny ceny SmlouvaHned na jednom místě: základní a rozšířený dokument, tematické balíčky, doplňky a navazující dokumenty. Ceny jsou konečné.',
  alternates: { canonical: canonicalUrl },
  openGraph: {
    title: 'Ceník smluv a balíčků 2026',
    description: 'Ceny dokumentů, balíčků a doplňků SmlouvaHned na jednom místě. Ceny jsou konečné, bez předplatného.',
    url: canonicalUrl,
    type: 'website',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'SmlouvaHned — ceník' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Ceník smluv a balíčků 2026',
    description: 'Ceny dokumentů, balíčků a doplňků SmlouvaHned. Ceny jsou konečné, bez předplatného.',
    images: ['/og-image.png'],
  },
};

/** Řádek ceníku: název, co obsahuje a cena vpravo. */
function PriceRow({ title, price, children }: { title: string; price: string; children: ReactNode }) {
  return (
    <li className="grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-2 py-6 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)_7rem] lg:gap-x-10">
      <h3 className="text-[1.0625rem] leading-snug">{title}</h3>
      <p className="whitespace-nowrap text-right text-xl font-semibold leading-snug tabular-nums text-gold-light lg:col-start-3 lg:row-start-1">{price}</p>
      <div className="col-span-2 max-w-[65ch] text-base leading-relaxed text-sand lg:col-span-1 lg:col-start-2 lg:row-start-1">{children}</div>
    </li>
  );
}

function Contents({ items }: { items: readonly string[] }) {
  return (
    <ul className="mt-2 list-disc space-y-1 pl-5 marker:text-gold">
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  );
}

export default function PricingPage() {
  const packages = getAvailableThematicPackages();
  const caseEngine = isFeatureEnabled('caseEngine');

  return (
    <PortalShell
      crumbs={[{ label: 'SmlouvaHned', href: '/' }, { label: 'Ceník', href: '/cenik' }]}
      title="Ceník 2026"
      lead="Platíte jednorázově za konkrétní dokument nebo balíček, bez registrace, předplatného a skrytých poplatků. Ceny jsou konečné; prodávající není plátcem DPH."
      action={<Link href="/#smlouvy" className="site-button-primary">Vybrat dokument</Link>}
    >
      <PortalStack>
        <PortalSection id="cenik-dokumenty" title="Jednotlivé dokumenty">
          <ul className="rows">
            {PRICING_TIERS.map((tier) => (
              <PriceRow key={tier.key} title={tier.title} price={tier.priceLabel}>
                <p>{tier.shortDescription}</p>
                <Contents items={tier.bullets} />
              </PriceRow>
            ))}
          </ul>
          {FREE_BASIC_DPP ? (
            <p className="mt-4 max-w-[65ch] text-base leading-relaxed text-sand">
              Základní dohoda o provedení práce (DPP) je v aktivním experimentu zdarma; rozšířená DPP
              stojí jako ostatní rozšířené dokumenty.
            </p>
          ) : null}
        </PortalSection>

        <PortalSection
          id="cenik-balicky"
          title="Balíčky"
          lead={`Balíček obsahuje hlavní dokument v rozšířené variantě a navazující podklady pro danou situaci. Odkaz ke stažení je dostupný ${COMPLETE_ARCHIVE_DAYS} dní.`}
        >
          <ul className="rows">
            {packages.map((pkg) => (
              <PriceRow key={pkg.key} title={pkg.title} price={pkg.priceLabel}>
                <p>{pkg.suitableFor}</p>
                <div className="mt-1 flex flex-wrap items-start gap-x-7">
                  <details className="open:w-full">
                    <summary className="inline-flex min-h-11 cursor-pointer items-center text-gold-light underline decoration-gold/35 underline-offset-4 hover:decoration-current">
                      Co balíček obsahuje
                    </summary>
                    <Contents items={pkg.includedOutputs} />
                  </details>
                  <Link href={pkg.href} className="link-gold-elegant inline-flex min-h-11 items-center">
                    Více o balíčku<span className="sr-only"> {pkg.title}</span>
                  </Link>
                </div>
              </PriceRow>
            ))}
          </ul>
        </PortalSection>

        <PortalSection
          id="cenik-doplnky"
          title="Volitelné doplňky"
          lead="Doplňky si přidáte v pokladně k hotovému dokumentu. Co už je ve variantě nebo balíčku zahrnuto, se znovu nenabízí."
        >
          <ul className="rows">
            {CHECKOUT_ADDONS.map((addon) => (
              <PriceRow key={addon.key} title={addon.title} price={addon.priceLabel}>
                <p>{addon.description}</p>
              </PriceRow>
            ))}
          </ul>
        </PortalSection>

        {caseEngine ? (
          <PortalSection id="cenik-zakazka" title="Moje zakázka">
            <ul className="rows">
              <PriceRow title="Navazující dokument k zakázce" price={CASE_DOCUMENT_PRICE_LABEL}>
                <p>
                  Předávací protokol, změnový list, potvrzení víceprací a další dokumenty v průběhu
                  zakázky. U zakázky založené z balíčku Zakázka Plus jsou v ceně balíčku.
                </p>
              </PriceRow>
            </ul>
          </PortalSection>
        ) : null}

        <section aria-labelledby="cenik-platba">
          <h2 id="cenik-platba" className="text-xl">Platba a dostupnost</h2>
          <div className="mt-3 max-w-[70ch] space-y-3 text-base leading-relaxed text-sand">
            <p>Platba kartou, Apple Pay nebo Google Pay přes Stripe.</p>
            <p>
              Dostupnost odkazu ke stažení: základní dokument {BASIC_ARCHIVE_DAYS} dní, rozšířený
              dokument a balíčky {COMPLETE_ARCHIVE_DAYS} dní, s doplňkem archivace 90 dní.
              Podrobnosti o platbě, odstoupení a reklamaci jsou v{' '}
              <Link href="/obchodni-podminky#ceny" className="link-gold-elegant">obchodních podmínkách</Link>
              , odpovědi na časté otázky v{' '}
              <Link href="/faq" className="link-gold-elegant">FAQ</Link>.
            </p>
            <p className="text-sm text-sand-dim">Prodávající: {SELLER_IDENTIFICATION}.</p>
          </div>
        </section>
      </PortalStack>
    </PortalShell>
  );
}
