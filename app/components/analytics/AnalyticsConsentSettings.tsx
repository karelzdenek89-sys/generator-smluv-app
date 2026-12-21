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

const FOCUS_RING = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400';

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
    <div className="mt-5 rounded-2xl border border-white/[0.1] bg-white/[0.03] p-5 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]">
      <div className="text-xs font-semibold text-slate-100">
        {consent
          ? statusCopy[consent]
          : withGoogleAnalytics
            ? 'O analytice (vlastní měření a Google Analytics 4) jste zatím nerozhodli.'
            : 'O vlastní produktové analytice jste zatím nerozhodli.'}
      </div>
      <p className="mt-2 text-xs leading-6 text-slate-400">
        Volbu můžete kdykoli změnit. Vypnutí zastaví další browserové měření a nové atribuce a ihned odstraní
        krátkodobý záznam z tohoto panelu; serverové události již atribuovaného dokumentu tím zpětně nesmaže.
        {withGoogleAnalytics ? ' Zároveň vypne Google Analytics 4 a smaže jeho cookies _ga z tohoto prohlížeče.' : null}
      </p>
      <div className="mt-4 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => choose(false)}
          className={`rounded-full border border-white/[0.15] bg-white/[0.04] px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] transition hover:border-white/35 motion-reduce:transition-none ${FOCUS_RING}`}
        >
          Odmítnout
        </button>
        <button
          type="button"
          onClick={() => choose(true)}
          className={`rounded-full border border-[#e8d092]/50 bg-gradient-to-b from-[#e8d092] to-[#c9a852] px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-[#0a0c12] shadow-[inset_0_1px_0_rgba(255,255,255,0.5)] transition hover:brightness-105 motion-reduce:transition-none ${FOCUS_RING}`}
        >
          Přijmout analytiku
        </button>
      </div>
    </div>
  );
}
