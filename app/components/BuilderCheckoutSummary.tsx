'use client';

import { usePathname } from 'next/navigation';
import {
  PRICING_UPSELL_COPY,
  PRICING_TIER_CONFIG,
  type PricingTier,
} from '@/lib/pricing';
import { getAnalyticsDefaultsForPathname, trackEvent } from '@/lib/analytics';
import {
  getEffectiveIncludedItems,
  getThematicPackageConfig,
} from '@/lib/packages';
import type { LeaseFormUi } from '@/lib/i18n/lease-form';
import { normalizeLocale } from '@/lib/locale';
import {
  getLocalizedCheckoutCopy,
  getLocalizedPackagePresentation,
  getLocalizedPricingTier,
} from '@/lib/i18n/pricing-locale';
import type { PublicMonetizationPolicy } from '@/lib/monetization-policy';
import { getFreeBasicPdfCopy } from '@/lib/monetization-copy';

type BuilderCheckoutSummaryProps = {
  tier: PricingTier;
  contractType?: string;
  packageKey?: string | null;
  onUpgrade?: () => void;
  title?: string;
  documentLabel?: string;
  summaryCopy?: LeaseFormUi['checkoutSummary'];
  locale?: string | null;
  monetizationPolicy?: PublicMonetizationPolicy | null;
};

export default function BuilderCheckoutSummary({
  tier,
  contractType,
  packageKey,
  onUpgrade,
  title,
  documentLabel = 'Vybraný dokument',
  summaryCopy,
  locale: localeProp,
  monetizationPolicy,
}: BuilderCheckoutSummaryProps) {
  const pathname = usePathname();
  const isComplete = tier === 'complete';
  const packageConfig = getThematicPackageConfig(packageKey);
  const locale = normalizeLocale(localeProp);
  const freeCopy = getFreeBasicPdfCopy(locale);
  const localizedCheckout = getLocalizedCheckoutCopy(locale);
  const paidSummaryCopy = locale === 'en'
    ? {
        title: 'What you will receive',
        download: 'Download immediately after payment. No registration or subscription.',
        security: 'Stripe processes payment details. The document is a standardized output, not individual legal advice.',
      }
    : locale === 'ua'
      ? {
          title: 'Що ви отримаєте',
          download: 'Завантаження одразу після оплати. Без реєстрації та підписки.',
          security: 'Платіжні дані обробляє Stripe. Документ є стандартизованим результатом, а не індивідуальною юридичною консультацією.',
        }
      : {
          title: 'Co získáte',
          download: 'Stažení ihned po platbě. Bez registrace a bez předplatného.',
          security: 'Platební údaje zpracovává Stripe. Dokument je standardizovaný výstup, ne individuální právní poradenství.',
        };
  const localizedPackage = packageConfig
    ? getLocalizedPackagePresentation(packageConfig.key, locale)
    : null;
  const defaults = getAnalyticsDefaultsForPathname(pathname ?? '/');
  const copy = summaryCopy;
  const isFreeBasic = !packageConfig
    && tier === 'basic'
    && monetizationPolicy?.mode === 'free_experiment';
  const resolvedTitle = title
    ?? copy?.title
    ?? (isFreeBasic ? freeCopy.summaryTitle : paidSummaryCopy.title);
  const includedItems = isFreeBasic
    ? freeCopy.includedItems
    : getEffectiveIncludedItems(contractType, tier, packageKey, locale);
  const priceLabel = isFreeBasic
    ? freeCopy.priceLabel
    : packageConfig?.priceLabel ?? PRICING_TIER_CONFIG[tier].priceLabel;
  const itemTitle = packageConfig ? localizedPackage?.title ?? packageConfig.title : documentLabel;
  const itemNote = packageConfig
    ? localizedPackage?.checkoutDescription ?? packageConfig.checkoutDescription
    : getLocalizedPricingTier(isComplete ? 'complete' : 'basic', locale).title;
  const includesHeading = packageConfig
    ? copy?.packageIncludes ?? localizedCheckout.packageIncludesHeading
    : copy?.variantIncludes ?? localizedCheckout.variantIncludesHeading;

  return (
    <>
      <h3 className="text-lg leading-snug">{resolvedTitle}</h3>

      <div className="mt-4 flex flex-wrap items-baseline justify-between gap-x-4">
        <span className="text-base font-semibold text-cream">{itemTitle}</span>
        <span className="shrink-0 text-xl font-semibold tabular-nums text-cream">{priceLabel}</span>
      </div>
      <p className="mt-1 text-sm leading-6 text-sand-dim">{itemNote}</p>

      <p className="mt-5 text-sm font-medium text-sand">{includesHeading}</p>
      <ul className="mt-2 list-disc space-y-1.5 pl-5 text-sm leading-6 text-sand marker:text-sand-dim">
        {includedItems.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ul>

      {!packageConfig && !isComplete && onUpgrade ? (
        <div className="mt-5 border-t border-[var(--line)] pt-4">
          <p className="text-sm leading-6 text-sand-dim">
            {copy?.upgradeDescription ?? localizedCheckout.upsellDescription ?? PRICING_UPSELL_COPY.description}
          </p>
          <button
            type="button"
            onClick={() => {
              trackEvent('builder_upgrade_clicked', {
                ...defaults,
                source: 'builder',
                surface: 'builder_summary',
                contract_type: defaults.contract_type,
                tier: 'complete',
                previous_tier: 'basic',
                price_band: '199',
                cta_type: 'summary_upgrade',
              });
              onUpgrade();
            }}
            className="link-gold-elegant min-h-11 text-left text-sm"
          >
            {copy?.upgradeButton ?? copy?.upgradeCta ?? localizedCheckout.upsellCta ?? PRICING_UPSELL_COPY.cta}
          </button>
        </div>
      ) : null}

      <p className="mb-5 mt-5 border-t border-[var(--line)] pt-4 text-sm leading-6 text-sand-dim">
        {isFreeBasic
          ? `${freeCopy.summaryDownload} ${freeCopy.summaryRetention}`
          : `${paidSummaryCopy.download} ${paidSummaryCopy.security}`}
      </p>
    </>
  );
}
