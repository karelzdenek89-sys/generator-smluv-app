import TrackedLink from '@/app/components/analytics/TrackedLink';
import type { AnalyticsEventName, AnalyticsEventParams, PriceBand } from '@/lib/analytics';
import type { ThematicPackageKey } from '@/lib/packages';
import { LandingSection } from './landing/LandingBlocks';

const PRICE_BANDS: readonly PriceBand[] = ['99', '199', '299', '399', '599'];

/**
 * Odvodí cenové pásmo z popisku ceny („399 Kč" → „399").
 *
 * Neznámý popisek raději nechá pásmo nevyplněné, než aby ho zařadil špatně —
 * nový produkt se tak v reportingu neschová pod cizí cenovku.
 */
function priceBandFromLabel(priceLabel: string): PriceBand | undefined {
  return PRICE_BANDS.find((band) => priceLabel.startsWith(band));
}

export type ProductPathGuideItem = {
  key: string;
  title: string;
  priceLabel: string;
  description: string;
  href: string;
  cta: string;
  /** Údaje z datových souborů; řádkové zobrazení štítky ani zvýraznění nepoužívá. */
  badge?: string;
  highlight?: boolean;
  /**
   * Klíč balíčku, pokud tato karta nabízí balíček místo samostatného dokumentu.
   * Kliknutí na ni navíc odešle `bundle_selected`, aby šlo měřit, jak často
   * návštěvník v rozhodovacím bodě zvolí balíček proti jednomu dokumentu.
   */
  bundleKey?: ThematicPackageKey;
};

export type ProductPathGuideTrackingContext = {
  eventName: AnalyticsEventName;
  source: string;
  surface: string;
  extraParams?: AnalyticsEventParams;
};

type ProductPathGuideProps = {
  title: string;
  intro?: string;
  note?: string;
  items: readonly ProductPathGuideItem[];
  trackingContext?: ProductPathGuideTrackingContext;
};

/** Volba rozsahu: jeden řádek na variantu, cena vpravo. */
export default function ProductPathGuide({
  title,
  intro,
  note,
  items,
  trackingContext,
}: ProductPathGuideProps) {
  return (
    <LandingSection title={title} lead={intro}>
      <ul className="rows">
        {items.map((item) => (
          <li key={item.key}>
            <TrackedLink
              href={item.href}
              eventName={trackingContext?.eventName ?? 'homepage_pricing_path_click'}
              eventParams={{
                source: trackingContext?.source ?? 'homepage',
                surface: trackingContext?.surface ?? 'homepage',
                cta_type: item.key,
                price_band: priceBandFromLabel(item.priceLabel),
                destination: item.href,
                ...trackingContext?.extraParams,
              }}
              extraEventName={item.bundleKey ? 'bundle_selected' : undefined}
              extraEventParams={
                item.bundleKey
                  ? {
                      source: trackingContext?.source ?? 'homepage',
                      surface: trackingContext?.surface ?? 'homepage',
                      offer_type: 'content_bundle',
                      product_id: item.bundleKey,
                      package_key: item.bundleKey,
                      price_band: priceBandFromLabel(item.priceLabel),
                      destination: item.href,
                    }
                  : undefined
              }
              className="group grid grid-cols-[minmax(0,1fr)_auto] gap-x-6 gap-y-1 py-5 no-underline md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_4.5rem] md:gap-x-10"
            >
              <span className="font-medium leading-relaxed text-cream transition-colors group-hover:text-gold-light">{item.title}</span>
              <span className="row-start-2 max-w-[60ch] leading-relaxed text-sand max-md:col-span-2 md:row-start-auto">
                {item.description}
                <span className="mt-2 block text-sm text-gold underline decoration-[var(--line-strong)] underline-offset-4 transition-colors group-hover:text-gold-light">
                  {/* Texty v lib/situations.ts končí šipkou, v rozhraní ji nepoužíváme. */}
                  {item.cta.replace(/\s*→$/, '')}
                </span>
              </span>
              <span className="whitespace-nowrap text-right font-medium leading-relaxed tabular-nums text-gold-light">{item.priceLabel}</span>
            </TrackedLink>
          </li>
        ))}
      </ul>
      {note ? <p className="mt-5 max-w-[65ch] text-sm leading-relaxed text-sand-dim">{note}</p> : null}
    </LandingSection>
  );
}
