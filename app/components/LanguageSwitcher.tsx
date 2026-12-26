'use client';

import { ChevronDown } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useState, useRef, useEffect } from 'react';
import { ALL_LOCALES, LOCALE_META, type Locale } from '@/lib/i18n/locales';
import { getLanguageAlternates } from '@/lib/i18n/language-alternates';

type Variant = 'desktop' | 'mobile';

export default function LanguageSwitcher({
  current = 'cs',
  variant = 'desktop',
  placement = 'down',
}: {
  current?: Locale;
  variant?: Variant;
  /** `up` otevře nabídku nad tlačítkem (spodní okraj levého panelu). */
  placement?: 'down' | 'up';
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const alternates = getLanguageAlternates(usePathname());

  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onEsc(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onEsc);
    const onBack = () => setOpen(false);
    window.addEventListener('popstate', onBack);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onEsc);
      window.removeEventListener('popstate', onBack);
    };
  }, [open]);

  const meta = LOCALE_META[current];

  if (variant === 'mobile') {
    return (
      <div className="mt-4 border-t border-white/10 pt-4">
        <div className="text-xs text-slate-400 mb-3">
          Language / Jazyk
        </div>
        <div className="flex flex-wrap gap-2">
          {ALL_LOCALES.map(l => {
            const m = LOCALE_META[l];
            const isCurrent = l === current;
            return (
              <a
                key={l}
                href={alternates[l]}
                hrefLang={m.htmlLang}
                aria-current={isCurrent ? 'true' : undefined}
                className={
                  isCurrent
                    ? 'inline-flex min-h-11 items-center gap-2 rounded-lg border border-gold/60 px-3 text-sm text-cream'
                    : 'inline-flex min-h-11 items-center gap-2 rounded-lg border border-gold/20 px-3 text-sm text-sand hover:border-gold/50'
                }
              >
                <span aria-hidden>{m.flag}</span>
                <span>{m.nativeName}</span>
              </a>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        aria-expanded={open}
        className="inline-flex min-h-11 items-center gap-1.5 rounded-lg px-2.5 text-sm text-sand hover:text-cream transition-colors duration-150 lg:min-h-9"
      >
        <span className="sr-only">Jazyk: </span>
        <span>{meta.locale.toUpperCase()}</span>
        <ChevronDown size={14} strokeWidth={1.5} aria-hidden="true" />
      </button>
      {open && (
        <div
          className={`lg-panel absolute z-50 min-w-[180px] rounded-lg p-1 ${placement === 'up' ? 'bottom-full left-0 mb-2' : 'right-0 top-full mt-2'}`}
        >
          {ALL_LOCALES.map(l => {
            const m = LOCALE_META[l];
            const isCurrent = l === current;
            return (
              <a
                key={l}
                href={alternates[l]}
                hrefLang={m.htmlLang}
                aria-current={isCurrent ? 'true' : undefined}
                onClick={() => setOpen(false)}
                className={
                  isCurrent
                    ? 'flex items-center gap-2 min-h-11 rounded-md px-3 py-2 text-sm text-cream bg-navy-high'
                    : 'flex items-center gap-2 min-h-11 rounded-md px-3 py-2 text-sm text-sand hover:bg-navy-high hover:text-cream'
                }
              >
                <span aria-hidden className="text-base">{m.flag}</span>
                <span>{m.nativeName}</span>
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}
