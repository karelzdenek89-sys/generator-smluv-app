'use client';

import { useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';
import styles from './language-suggestion.module.css';

type Suggestion = 'en' | 'ua';

const STORAGE_KEY = 'sh-language-suggestion';

const COPY: Record<Suggestion, { lang: string; title: string; text: string; cta: string; href: string; close: string }> = {
  en: {
    lang: 'en',
    title: 'This page is in Czech',
    text: 'Czech contracts with a complete English translation are in English here.',
    cta: 'Continue in English',
    href: '/en',
    close: 'Stay on the Czech page',
  },
  ua: {
    lang: 'uk',
    title: 'Ця сторінка чеською',
    text: 'Чеські договори з повним українським перекладом — українською тут.',
    cta: 'Продовжити українською',
    href: '/ua',
    close: 'Залишитися на чеській сторінці',
  },
};

function readDismissed(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) === 'dismissed';
  } catch {
    return false;
  }
}

/** Suggests the EN/UA site when the browser's preferred language is not Czech or Slovak. */
function detectSuggestion(): Suggestion | null {
  if (readDismissed()) return null;
  const languages = navigator.languages?.length ? navigator.languages : [navigator.language];
  const primary = (languages[0] ?? '').toLowerCase();
  if (!primary || primary.startsWith('cs') || primary.startsWith('sk')) return null;
  if (primary.startsWith('uk') || primary.startsWith('ru')) return 'ua';
  return 'en';
}

const subscribeNoop = () => () => {};

export default function LanguageSuggestion() {
  const suggestion = useSyncExternalStore(subscribeNoop, detectSuggestion, () => null);
  const [closed, setClosed] = useState(false);

  if (!suggestion || closed) return null;
  const copy = COPY[suggestion];

  const dismiss = () => {
    try {
      window.localStorage.setItem(STORAGE_KEY, 'dismissed');
    } catch {
      // Storage may be unavailable (private mode); closing still works for this view.
    }
    setClosed(true);
  };

  return (
    <div
      lang={copy.lang}
      role="region"
      aria-label={copy.title}
      className={`${styles.toast} lg-panel fixed inset-x-3 top-[76px] z-[60] mx-auto max-w-md rounded-2xl py-4 pl-5 pr-14 sm:left-auto sm:right-5 sm:top-[88px]`}
    >
      <p className="text-base font-medium text-cream">{copy.title}</p>
      <p className="mt-1 hidden text-sm leading-relaxed text-sand sm:block">{copy.text}</p>
      <Link href={copy.href} hrefLang={copy.lang} onClick={dismiss} className="site-button-secondary mt-3">
        {copy.cta}
      </Link>
      <button
        type="button"
        onClick={dismiss}
        aria-label={copy.close}
        title={copy.close}
        className="absolute right-1.5 top-1.5 flex h-11 w-11 items-center justify-center rounded-lg text-sand-dim transition-colors hover:bg-navy-high hover:text-cream"
      >
        <X size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
