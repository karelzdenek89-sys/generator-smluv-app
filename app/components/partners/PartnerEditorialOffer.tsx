'use client';

import { useEffect, useRef } from 'react';
import { trackEvent } from '@/lib/analytics';
import { createPartnerClickId } from '@/lib/partners/attribution';
import type { PublicPartnerOffer } from '@/lib/partners/types';
import {
  isProductAnalyticsConsentGranted,
  subscribeToProductAnalyticsConsent,
} from '@/lib/analytics-attribution';

type PartnerEditorialOfferProps = {
  offer: PublicPartnerOffer;
  sourcePage: string;
};

function analyticsParams(offer: PublicPartnerOffer, sourcePage: string) {
  return {
    source: sourcePage,
    surface: 'seo_article_after_product_cta',
    source_page: sourcePage,
    offer_type: 'partner' as const,
    product_id: offer.id,
    partner_id: offer.partnerId,
    provider: offer.provider,
    offer_category: offer.category,
    contract_type: 'car_sale' as const,
    locale: 'cs',
    placement: 'article' as const,
  };
}

export default function PartnerEditorialOffer({ offer, sourcePage }: PartnerEditorialOfferProps) {
  const cardRef = useRef<HTMLElement>(null);
  const eligibleSent = useRef(false);
  const viewedSent = useRef(false);

  useEffect(() => {
    const recordEligible = () => {
      if (eligibleSent.current) return;
      eligibleSent.current = trackEvent(
        'partner_offer_eligible',
        analyticsParams(offer, sourcePage),
      );
    };
    recordEligible();
    return subscribeToProductAnalyticsConsent(recordEligible);
  }, [offer, sourcePage]);

  useEffect(() => {
    const element = cardRef.current;
    if (!element || typeof IntersectionObserver === 'undefined') return;
    let observer: IntersectionObserver | null = null;
    const startObserver = () => {
      if (viewedSent.current || observer || !isProductAnalyticsConsentGranted()) return;
      observer = new IntersectionObserver(([entry]) => {
        if (!entry?.isIntersecting || viewedSent.current) return;
        viewedSent.current = trackEvent(
          'partner_offer_viewed',
          analyticsParams(offer, sourcePage),
        );
        if (viewedSent.current) observer?.disconnect();
      }, { threshold: 0.5 });
      observer.observe(element);
    };
    startObserver();
    const unsubscribe = subscribeToProductAnalyticsConsent(startObserver);
    return () => {
      unsubscribe();
      observer?.disconnect();
    };
  }, [offer, sourcePage]);

  return (
    <aside
      ref={cardRef}
      aria-label="Samostatná služba pro prověření historie vozidla"
      className="mt-10 border-y border-[var(--line)] py-8"
    >
      <h2 className="text-lg">{offer.title}</h2>
      <p className="mt-1 text-sm text-sand-dim">
        {offer.provider}
        {offer.isAffiliate ? ', partnerský odkaz' : null}
      </p>
      <p className="mt-3 max-w-[65ch] text-base leading-7 text-sand">{offer.description}</p>
      <p className="mt-3 max-w-[65ch] text-sm leading-6 text-sand-dim">{offer.disclosure}</p>
      <a
        href={offer.href}
        target="_blank"
        rel={offer.isAffiliate ? 'noopener noreferrer nofollow sponsored' : 'noopener noreferrer'}
        onClick={() => trackEvent('partner_offer_clicked', {
          ...analyticsParams(offer, sourcePage),
          partner_click_id: createPartnerClickId(),
        })}
        className="site-button-secondary mt-5 w-full sm:w-auto"
      >
        {offer.cta}
        <span className="sr-only"> (otevře se v nové kartě)</span>
      </a>
    </aside>
  );
}
