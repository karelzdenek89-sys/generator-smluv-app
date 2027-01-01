'use client';

import { useEffect, type ReactNode } from 'react';
import { getPriceRevealCopy, PRICE_REVEAL_VARIANT } from '@/lib/price-reveal-copy';
import Link from 'next/link';
import { LAST_CONTENT_REVISION_ISO } from '@/lib/current-year';
import { usePathname } from 'next/navigation';
import { getAnalyticsDefaultsForPathname, trackEvent } from '@/lib/analytics';
import {
  isProductAnalyticsConsentGranted,
  rememberTrafficAttributionIfEmpty,
  subscribeToProductAnalyticsConsent,
} from '@/lib/analytics-attribution';
import { getContractTypeByPath, isExpatContract } from '@/lib/locale';
import { BuilderLocaleNotice, useBuilderLocale } from '@/app/components/BuilderLocaleNotice';
import WhyNotGenericBlock from '@/app/components/marketing/WhyNotGenericBlock';
import { getEffectivePriceBand, getThematicPackageConfig } from '@/lib/packages';
import type { MonetizationMode } from '@/lib/monetization-policy';
import { getContractLandingChromeCopy } from '@/lib/i18n/contract-landing-copy';

export interface ContractLandingBenefit {
  /** Dědictví starých překladů; nevykresluje se. */
  icon?: string;
  text: string;
}

export interface ContractLandingFaq {
  q: string;
  a: string;
}

export interface ContractLandingAlternative {
  label: string;
  href: string;
  text: string;
}

export interface ContractLandingSectionProps {
  badge: string;
  h1Main: string;
  h1Accent?: string;
  h1Suffix?: string;
  subtitle: string;
  benefits: ContractLandingBenefit[];
  contents: string[];
  whenSuitable: string[];
  whenOther?: ContractLandingAlternative[];
  faq: ContractLandingFaq[];
  ctaLabel?: string;
  formId?: string;
  guideHref?: string;
  guideLabel?: string;
  differentiationHint?: string;
  monetizationMode?: MonetizationMode;
  experimentId?: string | null;
  experimentVariant?: string | null;
  /** Další rozbalovací řádky (průvodce, balíček) ve stejném seznamu jako podrobnosti. */
  extraFolds?: ReactNode;
}

export default function ContractLandingSection({
  badge,
  h1Main,
  h1Accent,
  h1Suffix,
  subtitle,
  benefits,
  contents,
  whenSuitable,
  whenOther,
  faq,
  ctaLabel = 'Pokračovat k vytvoření dokumentu',
  formId = 'formular',
  guideHref,
  guideLabel = 'Průvodce k tomuto dokumentu',
  differentiationHint,
  monetizationMode,
  experimentId,
  experimentVariant,
  extraFolds,
}: ContractLandingSectionProps) {
  const pathname = usePathname();
  const locale = useBuilderLocale();
  const contractType = getContractTypeByPath(pathname);
  const isLocalized = locale !== 'cs' && Boolean(contractType && isExpatContract(contractType));
  const chromeCopy = getContractLandingChromeCopy(isLocalized ? locale : 'cs');

  const revisionLabel = isLocalized
    ? locale === 'ua' ? 'Редакційна перевірка' : 'Editorial review'
    : 'Redakční kontrola obsahu';
  const revisionDate = new Intl.DateTimeFormat(
    isLocalized ? (locale === 'ua' ? 'uk-UA' : 'en-GB') : 'cs-CZ',
    { dateStyle: 'medium', timeZone: 'UTC' },
  ).format(new Date(LAST_CONTENT_REVISION_ISO));

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth', block: 'start' });
  };

  const openDetailsAndScroll = () => {
    const details = document.getElementById('obsah');
    if (details instanceof HTMLDetailsElement) details.open = true;
    window.requestAnimationFrame(() => scrollTo('obsah'));
  };

  useEffect(() => {
    const currentPath = pathname ?? '/';
    if (currentPath === '/dpp' && monetizationMode === undefined) return;
    let sent = false;
    const recordView = () => {
      if (sent || !isProductAnalyticsConsentGranted()) return;
      const packageKey = new URLSearchParams(window.location.search).get('package');
      const packageConfig = getThematicPackageConfig(packageKey);
      const defaults = getAnalyticsDefaultsForPathname(currentPath);

      rememberTrafficAttributionIfEmpty({
        source: 'builder_landing',
        label: `Builder: ${currentPath}`,
        pathname: currentPath,
      });
      trackEvent('builder_view', {
        ...defaults,
        source: 'builder',
        surface: 'builder',
        entry_mode: packageConfig ? 'package_flow' : 'single_document',
        package_key: packageConfig?.key,
        monetization_mode: monetizationMode ?? 'paid',
        experiment_id: experimentId ?? undefined,
        variant: experimentVariant ?? PRICE_REVEAL_VARIANT,
        landing_page: currentPath,
      });

      if (packageConfig) {
        trackEvent('package_flow_entered', {
          ...defaults,
          source: 'package_landing',
          surface: 'builder',
          package_key: packageConfig.key,
          entry_mode: 'package_flow',
          price_band: getEffectivePriceBand('complete', packageConfig.key),
        });
      }
      sent = true;
    };
    recordView();
    return subscribeToProductAnalyticsConsent(recordView);
  }, [experimentId, experimentVariant, monetizationMode, pathname]);

  useEffect(() => {
    const form = document.getElementById(formId);
    if (!form) return;
    let sent = false;
    const recordStart = (event: Event) => {
      if (sent || !(event.target instanceof HTMLInputElement || event.target instanceof HTMLSelectElement || event.target instanceof HTMLTextAreaElement)) return;
      const defaults = getAnalyticsDefaultsForPathname(pathname ?? '/');
      sent = trackEvent('builder_form_started', {
        ...defaults,
        source: 'builder',
        surface: 'builder_form',
      });
    };
    form.addEventListener('input', recordStart);
    form.addEventListener('change', recordStart);
    return () => {
      form.removeEventListener('input', recordStart);
      form.removeEventListener('change', recordStart);
    };
  }, [formId, pathname]);

  return (
    <>
      <section className="site-frame grid grid-cols-1 gap-x-16 gap-y-10 pb-12 pt-12 lg:pt-16 xl:grid-cols-[minmax(0,1fr)_380px]">
        <div>
          <h1 className="site-heading-xl">
            {h1Main}
            {h1Accent ? ` ${h1Accent}` : null}
            {h1Suffix ? ` ${h1Suffix}` : null}
          </h1>
          <p className="site-body-lg mt-5 max-w-[65ch]">{subtitle}</p>

          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={() => scrollTo(formId)} className="site-button-primary">
              {ctaLabel}
            </button>
            <button type="button" onClick={openDetailsAndScroll} className="site-button-secondary">
              {chromeCopy.whatIsIncluded}
            </button>
          </div>

          <div className="mt-6 max-w-[65ch] space-y-2 text-sm leading-6 text-sand-dim">
            {monetizationMode !== 'free_experiment' ? (
              <p data-testid="paid-document-notice">{getPriceRevealCopy(locale).notice}</p>
            ) : null}
            <p>{getPriceRevealCopy(locale).draft}</p>
            <p>{revisionLabel} <time dateTime={LAST_CONTENT_REVISION_ISO}>{revisionDate}</time></p>
          </div>

          {guideHref ? (
            <Link href={guideHref} className="link-gold-elegant mt-3 inline-flex min-h-11 items-center text-sm">
              {guideLabel}
            </Link>
          ) : null}
        </div>

        <ul className="rows self-start">
          {benefits.map((item) => (
            <li key={item.text} className="py-3 text-base leading-7 text-sand">{item.text}</li>
          ))}
        </ul>
      </section>

      {contractType ? <BuilderLocaleNotice contractType={contractType} /> : null}

      <div className="site-frame">
        <details id="obsah" className="fold scroll-mt-24">
          <summary>
            <span>
              <span className="fold__title">{chromeCopy.detailsTitle}</span>
              <span className="fold__hint">{chromeCopy.detailsDescription}</span>
            </span>
          </summary>

          <div className="fold__body space-y-16">
            <section className="grid gap-x-16 gap-y-12 lg:grid-cols-2">
              <div>
                <h2 className="site-heading-lg">{chromeCopy.documentContents}</h2>
                <p className="mt-2 text-sm text-sand-dim">{badge}</p>
                <p className="site-body mt-4 max-w-[65ch]">{chromeCopy.structuredDescription}</p>
                <ul className="rows mt-6">
                  {contents.map((item) => (
                    <li key={item} className="py-3 text-base leading-7 text-sand">{item}</li>
                  ))}
                </ul>
              </div>

              <div className="space-y-12">
                <div>
                  <h2 className="site-heading-lg">{chromeCopy.whenSuitable}</h2>
                  <ul className="rows mt-6">
                    {whenSuitable.map((item) => (
                      <li key={item} className="py-3 text-base leading-7 text-sand">{item}</li>
                    ))}
                  </ul>
                </div>

                {whenOther?.length ? (
                  <div>
                    <h3 className="text-lg">{chromeCopy.whenOther}</h3>
                    <ul className="rows mt-4">
                      {whenOther.map((item) => (
                        <li key={item.href}>
                          <Link href={item.href} className="group block py-4">
                            <span className="block text-base font-medium text-cream transition-colors group-hover:text-gold-light">{item.label}</span>
                            <span className="mt-1 block text-sm leading-6 text-sand-dim">{item.text}</span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            </section>

            <WhyNotGenericBlock
              compact
              documentHint={differentiationHint}
              contractType={contractType}
              monetizationMode={monetizationMode}
            />

            <section>
              <h2 className="site-heading-lg">{chromeCopy.commonQuestions}</h2>
              <div className="mt-6 max-w-3xl">
                {faq.map((item) => (
                  <details key={item.q} className="fold">
                    <summary><span className="fold__title">{item.q}</span></summary>
                    <div className="fold__body max-w-[65ch] text-base leading-7 text-sand">{item.a}</div>
                  </details>
                ))}
              </div>
            </section>
          </div>
        </details>
        {extraFolds}
      </div>
    </>
  );
}
