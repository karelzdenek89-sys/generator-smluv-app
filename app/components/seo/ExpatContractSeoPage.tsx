import Link from 'next/link';
import SeoLandingTracker from '@/app/components/analytics/SeoLandingTracker';
import TrackedLink from '@/app/components/analytics/TrackedLink';
import {
  LandingBreadcrumb,
  LandingContainer,
  LandingFaq,
  LandingHero,
  LandingList,
  LandingSection,
  landingLinkClass,
} from '@/app/components/landing/LandingBlocks';
import { getTierPriceCzk } from '@/lib/pricing';
import { getPublicLocalePath, LEGAL_NOTICE, type AppLocale } from '@/lib/locale';
import { LEASE_USE_NOTICE_EN, LEASE_USE_NOTICE_UK } from '@/lib/i18n/safety-copy';
import type { ExpatSeoContent } from '@/lib/i18n/expat-seo-landings';
import { SITE_URL, absoluteUrl } from '@/lib/seo/site';

type Props = {
  locale: AppLocale;
  content: ExpatSeoContent;
};

function extraNotice(locale: AppLocale, contractKey: ExpatSeoContent['contractKey']) {
  if (contractKey !== 'lease') return null;
  return locale === 'ua' ? LEASE_USE_NOTICE_UK : LEASE_USE_NOTICE_EN;
}

export default function ExpatContractSeoPage({ locale, content }: Props) {
  const expatHref = `/${getPublicLocalePath(locale)}`;
  const landingPathname = new URL(content.canonical).pathname;
  const leaseNotice = extraNotice(locale, content.contractKey);
  const faqHeading = locale === 'ua' ? 'Часті запитання' : 'FAQ';

  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: content.faq.map((item) => ({
      '@type': 'Question',
      name: item.q,
      acceptedAnswer: { '@type': 'Answer', text: item.a },
    })),
  };

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'SmlouvaHned', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: content.expatHubLabel, item: absoluteUrl(expatHref) },
      { '@type': 'ListItem', position: 3, name: content.h1, item: content.canonical },
    ],
  };

  const webPageSchema = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: content.h1,
    description: content.subtitle,
    url: content.canonical,
    inLanguage: locale === 'ua' ? 'uk' : 'en',
    isPartOf: { '@type': 'WebSite', name: 'SmlouvaHned', url: SITE_URL },
  };

  return (
    <main className="site-page">
      <SeoLandingTracker pathname={landingPathname} label={content.breadcrumbLabel} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema).replace(/</g, '\\u003c') }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(webPageSchema).replace(/</g, '\\u003c') }}
      />

      <LandingContainer>
        <LandingBreadcrumb current={content.breadcrumbLabel}>
          <Link href="/">SmlouvaHned</Link>
          <span aria-hidden="true">›</span>
          <Link href={expatHref}>{content.expatHubLabel}</Link>
        </LandingBreadcrumb>

        <LandingHero
          title={content.h1}
          lead={content.subtitle}
          price={
            locale === 'ua'
              ? `Платні документи коштують від ${getTierPriceCzk('basic')} чеських крон. Пояснювальний переклад включено в ціну.`
              : `Paid documents start at CZK ${getTierPriceCzk('basic')}, with the explanatory translation included.`
          }
        >
          <TrackedLink
            href={content.builderHref}
            eventName="seo_landing_cta_click"
            eventParams={{
              source: 'seo_landing',
              surface: 'seo_landing',
              pathname: landingPathname,
              cta_type: 'hero_primary',
              destination: content.builderHref,
            }}
            data-testid={`seo-${content.contractKey}-cta`}
            className="site-button-primary"
          >
            {content.cta}
          </TrackedLink>
          <Link href={content.blogGuideHref} className={landingLinkClass}>
            {content.blogGuideLabel}
          </Link>
        </LandingHero>

        <LandingSection title={locale === 'ua' ? 'Важливо' : 'Important'}>
          <div className="max-w-[68ch] space-y-4 leading-relaxed">
            <p>{LEGAL_NOTICE[locale]}</p>
            {leaseNotice ? <p>{leaseNotice}</p> : null}
          </div>
          <div className="mt-8">
            <LandingList items={content.legalBullets} />
          </div>
        </LandingSection>

        <LandingSection title={faqHeading}>
          <LandingFaq items={content.faq} />
        </LandingSection>

        <div className="flex flex-wrap items-center gap-x-7 gap-y-3 pb-20 pt-12 md:pb-28">
          <TrackedLink
            href={content.builderHref}
            eventName="seo_landing_cta_click"
            eventParams={{
              source: 'seo_landing',
              surface: 'seo_landing',
              pathname: landingPathname,
              cta_type: 'footer_primary',
              destination: content.builderHref,
            }}
            className="site-button-primary"
          >
            {content.cta}
          </TrackedLink>
          <Link href={content.blogGuideHref} className={landingLinkClass}>
            {content.blogGuideLabel}
          </Link>
          <Link href={expatHref} className={landingLinkClass}>
            {content.backToExpats}
          </Link>
        </div>
      </LandingContainer>
    </main>
  );
}
