import TrackedLink from '@/app/components/analytics/TrackedLink';
import SeoLandingTracker from '@/app/components/analytics/SeoLandingTracker';
import type { AnalyticsEventName } from '@/lib/analytics';
import {
  LandingBreadcrumb,
  LandingContainer,
  LandingFaq,
  LandingHero,
  LandingList,
  LandingRows,
  LandingSection,
  landingLinkClass,
} from './landing/LandingBlocks';
import ProductPathGuide, {
  type ProductPathGuideItem,
  type ProductPathGuideTrackingContext,
} from './ProductPathGuide';
import TrustOutputBlock from './TrustOutputBlock';
import RelatedContracts from './RelatedContracts';
import WhyNotGenericBlock from './marketing/WhyNotGenericBlock';
import WhyUsArticleCallout from './marketing/WhyUsArticleCallout';
import type { ClusterKey } from '@/lib/internal-links';
import { breadcrumbSchema, jsonLdScript } from '@/lib/schemas';
import { PRICING_TIER_CONFIG } from '@/lib/pricing';
import {
  THEMATIC_PACKAGE_CONFIG,
  getEffectivePriceBand,
  type ThematicPackageKey,
} from '@/lib/packages';

type GuideFaq = {
  q: string;
  a: string;
};

type GuideItem = {
  title: string;
  text: string;
};

type GuideLandingTrackingContext =
  | { pageType: 'situation'; pageKey: 'landlord' | 'vehicle_sale' }
  | { pageType: 'package'; pageKey: ThematicPackageKey };

type GuideLandingPageProps = {
  afterIntro?: React.ReactNode;
  breadcrumbLabel: string;
  title: string;
  accent: string;
  description: string;
  primaryCta: { href: string; label: string };
  secondaryCta?: { href: string; label: string };
  summary: string[];
  suitableFor: GuideItem[];
  contents: GuideItem[];
  suitableSectionTitle?: string;
  contentsSectionTitle?: string;
  mistakesTitle?: string;
  mistakes?: string[];
  faq: GuideFaq[];
  bottomLinks?: { href: string; label: string }[];
  decisionGuide?: {
    title: string;
    intro?: string;
    note?: string;
    items: readonly ProductPathGuideItem[];
  };
  trustBlock?: {
    title: string;
    intro?: string;
    note?: string;
    items: readonly string[];
  };
  trackingContext?: GuideLandingTrackingContext;
  finalCtaTitle?: string;
  finalCtaBody?: string;
  relatedCluster?: ClusterKey;
  currentHref?: string;
  /** Např. „u nájemní smlouvy“ — pro blok odlišení od běžného vzoru */
  differentiationHint?: string;
  showDifferentiation?: boolean;
};

export default function GuideLandingPage({
  afterIntro,
  breadcrumbLabel,
  title,
  accent,
  description,
  primaryCta,
  secondaryCta,
  summary,
  suitableFor,
  contents,
  suitableSectionTitle = 'Pro jaké situace je dokument vhodný',
  contentsSectionTitle = 'Co dokument obvykle obsahuje',
  mistakesTitle = 'Na co si dát pozor',
  mistakes = [],
  faq,
  bottomLinks = [],
  decisionGuide,
  trustBlock,
  trackingContext,
  finalCtaTitle = 'Pokračujte do formuláře podle své situace',
  finalCtaBody = 'Ve formuláři doplníte hlavní údaje a po dokončení objednávky získáte standardizovaný výstup připravený k závěrečné kontrole a podpisu.',
  relatedCluster,
  currentHref,
  differentiationHint,
  showDifferentiation = true,
}: GuideLandingPageProps) {
  const eventName: AnalyticsEventName = trackingContext
    ? trackingContext.pageType === 'package'
      ? 'package_cta_click'
      : 'situation_cta_click'
    : 'seo_landing_cta_click';

  const trackingParams = trackingContext
    ? trackingContext.pageType === 'package'
      ? {
          source: 'package_page',
          surface: 'package_page',
          package_key: trackingContext.pageKey,
          price_band: getEffectivePriceBand('complete', trackingContext.pageKey),
        }
      : {
          source: 'situation_page',
          surface: 'situation_page',
          situation_key: trackingContext.pageKey,
        }
    : currentHref
      ? {
          source: 'seo_landing',
          surface: 'seo_landing',
          pathname: currentHref,
        }
      : undefined;

  const productPathTracking: ProductPathGuideTrackingContext | undefined =
    trackingContext && trackingParams
      ? {
          eventName,
          source: trackingParams.source ?? 'landing_page',
          surface: trackingParams.surface ?? 'landing_page',
          extraParams: trackingParams,
        }
      : currentHref
        ? {
            eventName: 'seo_landing_cta_click',
            source: 'seo_landing',
            surface: 'seo_landing',
            extraParams: { pathname: currentHref },
          }
        : undefined;

  const breadcrumbs = currentHref
    ? breadcrumbSchema([
        { label: 'SmlouvaHned', href: '/' },
        { label: breadcrumbLabel, href: currentHref },
      ])
    : null;

  const priceLine =
    trackingContext?.pageType === 'package'
      ? `Cena balíčku ${THEMATIC_PACKAGE_CONFIG[trackingContext.pageKey].priceLabel}, jednorázově`
      : `Samostatný dokument od ${PRICING_TIER_CONFIG.basic.priceLabel}, jednorázově`;

  const actions = (position: '' | 'final_') => (
    <>
      <TrackedLink
        href={primaryCta.href}
        eventName={eventName}
        eventParams={{
          ...trackingParams,
          cta_type: `${position}primary_cta`,
          destination: primaryCta.href,
        }}
        className="site-button-primary"
      >
        {primaryCta.label}
      </TrackedLink>
      {secondaryCta ? (
        <TrackedLink
          href={secondaryCta.href}
          eventName={eventName}
          eventParams={{
            ...trackingParams,
            cta_type: `${position}secondary_cta`,
            destination: secondaryCta.href,
          }}
          className={landingLinkClass}
        >
          {secondaryCta.label}
        </TrackedLink>
      ) : null}
    </>
  );

  return (
    <main className="site-page">
      {currentHref && !trackingContext ? (
        <SeoLandingTracker pathname={currentHref} label={breadcrumbLabel} />
      ) : null}
      {breadcrumbs ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdScript(breadcrumbs) }}
        />
      ) : null}
      <LandingContainer>
        <LandingBreadcrumb current={breadcrumbLabel}>
          <TrackedLink
            href="/"
            eventName={eventName}
            eventParams={{
              ...trackingParams,
              cta_type: 'breadcrumb_home',
              destination: '/',
            }}
          >
            SmlouvaHned
          </TrackedLink>
        </LandingBreadcrumb>

        <LandingHero
          title={title}
          accent={accent}
          lead={description}
          price={priceLine}
          note="Standardizovaný online produkt pro běžné a typizované situace. Nejde o individuální právní poradenství ani o poskytování advokátních služeb."
          aside={summary.length ? <LandingList items={summary.slice(0, 4)} columns={1} /> : null}
        >
          {actions('')}
        </LandingHero>

        {afterIntro ? <div className="pt-16">{afterIntro}</div> : null}

        {decisionGuide ? (
          <ProductPathGuide
            title={decisionGuide.title}
            intro={decisionGuide.intro}
            note={decisionGuide.note}
            items={decisionGuide.items}
            trackingContext={productPathTracking}
          />
        ) : null}

        <LandingSection title={contentsSectionTitle}>
          <LandingRows items={contents} />
          {trustBlock ? (
            <TrustOutputBlock
              title={trustBlock.title}
              intro={trustBlock.intro}
              items={trustBlock.items}
              note={trustBlock.note}
            />
          ) : null}
        </LandingSection>

        <LandingSection title={suitableSectionTitle}>
          <LandingRows items={suitableFor} />
          {mistakes.length ? (
            <details className="fold -mt-px">
              <summary><span className="fold__title">{mistakesTitle}</span></summary>
              <div className="fold__body"><LandingList items={mistakes} columns={1} /></div>
            </details>
          ) : null}
        </LandingSection>

        {showDifferentiation ? (
          <WhyNotGenericBlock
            className="pt-16 md:pt-24"
            documentHint={differentiationHint}
            seoPath={currentHref}
          />
        ) : null}
        <WhyUsArticleCallout className={showDifferentiation ? 'mt-10' : 'mt-16'} compact />

        <LandingSection title="Co si lidé před výběrem řeší nejčastěji">
          <LandingFaq items={faq} />
        </LandingSection>

        <LandingSection title={finalCtaTitle} lead={finalCtaBody}>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-3">{actions('final_')}</div>
          {bottomLinks.length > 0 ? (
            <nav aria-label="Další dokumenty" className="mt-8 flex flex-wrap gap-x-7">
              {bottomLinks.map((link) => (
                <TrackedLink
                  key={link.href}
                  href={link.href}
                  eventName={eventName}
                  eventParams={{ ...trackingParams, cta_type: 'bottom_link', destination: link.href }}
                  className={landingLinkClass}
                >
                  {link.label}
                </TrackedLink>
              ))}
            </nav>
          ) : null}
        </LandingSection>
      </LandingContainer>
      {relatedCluster && currentHref ? (
        <RelatedContracts currentHref={currentHref} cluster={relatedCluster} />
      ) : null}
    </main>
  );
}
