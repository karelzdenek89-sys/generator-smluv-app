'use client';

import type { ReactNode } from 'react';
import { BuilderLocaleProvider } from '@/app/components/BuilderLocaleNotice';
import LanguageBar from '@/app/components/LanguageBar';
import { LocalizedFooter } from '@/app/components/Footer';
import type { AppLocale } from '@/lib/locale';

export default function LocalizedBuilderShell({
  initialLocale,
  children,
}: {
  initialLocale: AppLocale;
  children: ReactNode;
}) {
  const isForeign = initialLocale === 'en' || initialLocale === 'ua';

  return (
    <BuilderLocaleProvider initialLocale={initialLocale}>
      <div
        className="contents"
        lang={isForeign ? (initialLocale === 'ua' ? 'uk' : 'en') : undefined}
        data-localized-builder-shell={isForeign ? initialLocale : undefined}
      >
        {isForeign ? <LanguageBar locale={initialLocale} /> : null}
        {children}
        {isForeign ? <LocalizedFooter locale={initialLocale} /> : null}
      </div>
    </BuilderLocaleProvider>
  );
}
