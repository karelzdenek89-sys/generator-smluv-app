'use client';

import { usePathname } from 'next/navigation';
import {
  BUILDER_COMPLETE_PERKS,
  BUILDER_PRICING_OPTIONS,
  PRICING_TIER_CONFIG,
  PRICING_SECTION_COPY,
  type PricingTier,
} from '@/lib/pricing';
import { getAnalyticsDefaultsForPathname, trackEvent } from '@/lib/analytics';
import { getContractTierCopy, getTierSelectorDescription } from '@/lib/tier-copy';
import type { LeaseFormUi } from '@/lib/i18n/lease-form';
import type { PublicMonetizationPolicy } from '@/lib/monetization-policy';
import { getFreeBasicPdfCopy } from '@/lib/monetization-copy';
import { builderRadioClass } from '@/app/components/BuilderFormParts';
import { normalizeLocale } from '@/lib/locale';
import { getLocalizedPricingTier } from '@/lib/i18n/pricing-locale';

type BuilderTierSelectorProps = {
  tier: PricingTier;
  onTierChange: (tier: PricingTier) => void;
  contractType?: string;
  title?: string;
  subtitle?: string;
  completeHighlights?: readonly string[];
  tierSelectorCopy?: LeaseFormUi['tierSelector'];
  monetizationPolicy?: PublicMonetizationPolicy | null;
  locale?: string | null;
};

export default function BuilderTierSelector({
  tier,
  onTierChange,
  contractType,
  title,
  subtitle,
  completeHighlights,
  tierSelectorCopy,
  monetizationPolicy,
  locale,
}: BuilderTierSelectorProps) {
  const pathname = usePathname();
  const contractTierCopy = getContractTierCopy(contractType);
  const copy = tierSelectorCopy;
  const normalizedLocale = normalizeLocale(locale);
  const genericCopy = normalizedLocale === 'en'
    ? {
        heading: 'Choose a document version',
        intro: 'Select the level that fits your situation. You can change it before checkout.',
        highlights: ['Broader clauses', 'Practical annexes', 'Longer availability'],
      }
    : normalizedLocale === 'ua'
      ? {
          heading: 'Виберіть версію документа',
          intro: 'Оберіть рівень відповідно до вашої ситуації. Його можна змінити перед оплатою.',
          highlights: ['Ширші положення', 'Практичні додатки', 'Довша доступність'],
        }
      : {
          heading: PRICING_SECTION_COPY.heading,
          intro: PRICING_SECTION_COPY.intro,
          highlights: contractTierCopy.completeHighlights ?? BUILDER_COMPLETE_PERKS,
        };
  const resolvedTitle = title ?? copy?.heading ?? genericCopy.heading;
  const resolvedSubtitle = subtitle ?? copy?.intro ?? genericCopy.intro;
  const resolvedCompleteHighlights =
    completeHighlights ?? copy?.completeHighlights ?? genericCopy.highlights;
  const freeBasic = monetizationPolicy?.mode === 'free_experiment';
  const freeCopy = getFreeBasicPdfCopy(locale);

  const handleTierChange = (nextTier: PricingTier) => {
    const defaults = getAnalyticsDefaultsForPathname(pathname ?? '/');

    trackEvent('builder_tier_selected', {
      ...defaults,
      source: 'builder',
      surface: 'builder',
      contract_type: defaults.contract_type,
      previous_tier: tier,
      tier: nextTier,
      price_band: nextTier === 'complete' ? '199' : freeBasic ? undefined : '99',
      monetization_mode: freeBasic && nextTier === 'basic' ? 'free_experiment' : 'paid',
      experiment_id: monetizationPolicy?.experimentId ?? undefined,
      variant: monetizationPolicy?.variant ?? undefined,
    });

    onTierChange(nextTier);
  };

  return (
    <fieldset>
      <legend className="text-lg font-semibold leading-snug text-cream">{resolvedTitle}</legend>
      <p className="mt-1 max-w-[65ch] text-sm leading-6 text-sand-dim">{resolvedSubtitle}</p>

      <div className="rows mt-4">
      {BUILDER_PRICING_OPTIONS.map((opt) => {
        const localizedLabel =
          copy && opt.value === 'basic'
            ? copy.basicLabel
            : copy && opt.value === 'complete'
              ? copy.completeLabel
              : getLocalizedPricingTier(opt.value, normalizedLocale).title;
        const localizedDesc =
          copy && opt.value === 'basic'
            ? copy.basicDesc
            : copy && opt.value === 'complete'
              ? copy.completeDesc
              : normalizedLocale === 'cs'
                ? getTierSelectorDescription(contractType, opt.value)
                : getLocalizedPricingTier(opt.value, normalizedLocale).shortDescription;

        return (
          <label key={opt.value} className="flex cursor-pointer items-start gap-3 py-5">
            <input
              type="radio"
              name="tier"
              value={opt.value}
              checked={tier === opt.value}
              onChange={() => handleTierChange(opt.value)}
              className={`${builderRadioClass} mt-0.5`}
            />
            <span className="min-w-0 flex-1">
              <span className="flex flex-wrap items-baseline justify-between gap-x-4">
                <span className="text-base font-semibold leading-6 text-cream">{localizedLabel}</span>
                <span className="text-base font-semibold tabular-nums text-cream">
                  {opt.value === 'basic' && freeBasic ? freeCopy.priceLabel : PRICING_TIER_CONFIG[opt.value].priceLabel}
                </span>
              </span>
              <span className="mt-1 block text-sm leading-6 text-sand">{localizedDesc}</span>
              {opt.value === 'complete' ? (
                <span className="mt-1 block text-sm leading-6 text-sand-dim">
                  {resolvedCompleteHighlights.join(', ')}
                </span>
              ) : null}
            </span>
          </label>
        );
      })}
      </div>
    </fieldset>
  );
}
