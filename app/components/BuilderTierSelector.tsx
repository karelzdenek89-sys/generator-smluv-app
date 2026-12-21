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
    <div className="space-y-3">
      <div className="mb-4">
        <div className="mb-2 text-xs font-black uppercase tracking-widest text-slate-400">
          {resolvedTitle}
        </div>
        <p className="text-sm leading-relaxed text-slate-400">{resolvedSubtitle}</p>
      </div>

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
        const localizedBadge =
          copy && opt.value === 'complete'
            ? copy.completeBadge
            : getLocalizedPricingTier(opt.value, normalizedLocale).badge;

        return (
        <label
          key={opt.value}
          className={`relative block cursor-pointer rounded-2xl border p-4 transition duration-200 ${
            tier === opt.value
              ? 'border-[#c9a852]/70 bg-[#c9a852]/[0.08] ring-1 ring-[#c9a852]/35 shadow-[0_12px_32px_-14px_rgba(201,168,82,0.45)]'
              : 'lg-card border-white/[0.1] hover:border-[#e8d092]/35'
          }`}
        >
          {localizedBadge && tier !== 'complete' ? (
            <div className="absolute -top-2.5 left-4">
              <span className="rounded-full bg-gradient-to-r from-[#c9a852] to-[#e8d092] px-3 py-0.5 text-[10px] font-black uppercase tracking-widest text-[#0a0c12] shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]">
                {localizedBadge}
              </span>
            </div>
          ) : null}

          <div className="flex items-start gap-3">
            <input
              type="radio"
              name="tier"
              value={opt.value}
              checked={tier === opt.value}
              onChange={() => handleTierChange(opt.value)}
              className="mt-1 h-5 w-5 accent-[#c9a852]"
            />
            <div className="flex-1">
              <div className="flex items-center justify-between gap-3">
                <span className="text-sm font-black uppercase tracking-wide text-[#e8d092]">
                  {localizedLabel}
                </span>
                <span className="max-w-28 text-right text-xs font-semibold text-white">
                  {opt.value === 'basic' && freeBasic ? freeCopy.priceLabel : PRICING_TIER_CONFIG[opt.value].priceLabel}
                </span>
              </div>
              <div className="mt-1 text-xs leading-relaxed text-slate-400">
                {localizedDesc}
              </div>
              {opt.value === 'complete' ? (
                <div className="mt-2 flex flex-wrap gap-2">
                  {resolvedCompleteHighlights.map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-[#c9a852]/20 bg-[#c9a852]/10 px-2 py-0.5 text-[10px] font-bold text-[#e8d092]/90"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          </div>
        </label>
      );
      })}
    </div>
  );
}
