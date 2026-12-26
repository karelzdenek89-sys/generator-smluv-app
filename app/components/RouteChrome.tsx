'use client';

import { useEffect, useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import LanguageBar from '@/app/components/LanguageBar';
import SiteHeader from '@/app/components/SiteHeader';
import type { SearchItem } from '@/lib/search-index';
import {
  getLocaleFromPathname,
  readQueryLocaleFromBrowser,
} from '@/lib/locale';

const SKIP_LABEL = { cs: 'Přeskočit na obsah', en: 'Skip to content', ua: 'Перейти до вмісту' } as const;

function subscribeToLocation(callback: () => void) {
  window.addEventListener('popstate', callback);
  window.addEventListener('pageshow', callback);
  return () => {
    window.removeEventListener('popstate', callback);
    window.removeEventListener('pageshow', callback);
  };
}

export default function RouteChrome({ searchItems = [] }: { searchItems?: readonly SearchItem[] }) {
  const pathname = usePathname();
  const queryLocale = useSyncExternalStore(subscribeToLocation, readQueryLocaleFromBrowser, () => null);
  const locale = getLocaleFromPathname(pathname, queryLocale ?? 'cs');

  useEffect(() => {
    document.documentElement.lang = locale === 'ua' ? 'uk' : locale;
  }, [locale]);

  // Private post-purchase surfaces deliberately render without the global Czech
  // header. This prevents a foreign-language customer from landing under Czech
  // navigation even when an older purchase e-mail did not carry ?lang=.
  const privateSurface = pathname === '/zakaznicka-zona' || pathname.startsWith('/success');
  // Od redesignu 2026-12 nese i homepage sdílený levý panel — jediná navigace webu.
  const showSiteHeader = locale === 'cs' && !privateSurface;

  // Cizojazyčné stránky s jazykem v adrese; formuláře (?lang=) mají přepínač ve svém obalu.
  const pathLocale = getLocaleFromPathname(pathname);
  const skipLink = <a href="#hlavni-obsah" className="skip-link">{SKIP_LABEL[locale]}</a>;
  if (pathLocale !== 'cs') return <>{skipLink}<LanguageBar locale={pathLocale} /></>;

  return showSiteHeader ? (
    <>
      {skipLink}
      <SiteHeader searchItems={searchItems} />
    </>
  ) : null;
}
