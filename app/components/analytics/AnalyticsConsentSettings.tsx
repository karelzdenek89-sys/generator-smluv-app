'use client';

import { useEffect, useState } from 'react';
import { isGoogleAnalyticsConfigured } from '@/lib/google-analytics';
import {
  getAnalyticsConsent,
  setProductAnalyticsConsent,
  type ProductAnalyticsConsent,
} from '@/lib/analytics-attribution';

const STATUS_COPY: Record<Exclude<ProductAnalyticsConsent, null>, string> = {
  granted: 'Vlastní produktová analytika je povolena.',
  denied: 'Vlastní produktová analytika je vypnuta.',
};

const STATUS_COPY_WITH_GA: Record<Exclude<ProductAnalyticsConsent, null>, string> = {
  granted: 'Analytika je povolena (vlastní produktové měření a Google Analytics 4).',
  denied: 'Analytika je vypnuta (vlastní produktové měření i Google Analytics 4).',
};

export default function AnalyticsConsentSettings() {
  const [consent, setConsent] = useState<ProductAnalyticsConsent>(null);
  const withGoogleAnalytics = isGoogleAnalyticsConfigured();
  const statusCopy = withGoogleAnalytics ? STATUS_COPY_WITH_GA : STATUS_COPY;

  useEffect(() => {
    const id = window.setTimeout(() => setConsent(getAnalyticsConsent()), 0);
    return () => window.clearTimeout(id);
  }, []);

  const choose = (granted: boolean) => {
    setProductAnalyticsConsent(granted);
    setConsent(granted ? 'granted' : 'denied');
  };

  return (
    <div className="mt-8 border-y border-[var(--line)] py-6">
      <div role="status" className="text-base font-medium text-cream">
        {consent
          ? statusCopy[consent]
          : withGoogleAnalytics
            ? 'O analytice (vlastní měření a Google Analytics 4) jste zatím nerozhodli.'
            : 'O vlastní produktové analytice jste zatím nerozhodli.'}
      </div>
      <p className="!mt-2 text-sm leading-relaxed text-sand-dim">
        Volbu můžete kdykoli změnit. Vypnutí zastaví další browserové měření a nové atribuce a ihned odstraní
        krátkodobý záznam z tohoto panelu; serverové události již atribuovaného dokumentu tím zpětně nesmaže.
        {withGoogleAnalytics ? ' Zároveň vypne Google Analytics 4 a smaže jeho cookies _ga z tohoto prohlížeče.' : null}
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => choose(false)}
          className="site-button-secondary"
        >
          Odmítnout
        </button>
        <button
          type="button"
          onClick={() => choose(true)}
          className="site-button-secondary"
        >
          Přijmout analytiku
        </button>
      </div>
    </div>
  );
}
