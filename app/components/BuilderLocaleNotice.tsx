'use client';

import {
  Fragment,
  createContext,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import type { ContractType } from '@/lib/contracts';
import {
  LEGAL_NOTICE,
  getBuilderCopy,
  getFallbackUiNotice,
  getUnsupportedFormNotice,
  isExpatContract,
  readBuilderLocaleFromBrowser,
  type AppLocale,
} from '@/lib/locale';
import { getBuilderNoticeLabels } from '@/lib/i18n/expat-locale-copy';
import {
  getEmploymentWorkEligibilityNotice,
  getLeaseUseNotice,
} from '@/lib/i18n/safety-copy';

const BuilderLocaleContext = createContext<AppLocale>('cs');

export function BuilderLocaleProvider({
  initialLocale,
  children,
}: {
  initialLocale: AppLocale;
  children: ReactNode;
}) {
  return (
    <BuilderLocaleContext.Provider value={initialLocale}>
      {children}
    </BuilderLocaleContext.Provider>
  );
}

export function useBuilderLocale(): AppLocale {
  const initialLocale = useContext(BuilderLocaleContext);
  return useSyncExternalStore(
    (onStoreChange) => {
      window.addEventListener('popstate', onStoreChange);
      window.addEventListener('pageshow', onStoreChange);
      return () => {
        window.removeEventListener('popstate', onStoreChange);
        window.removeEventListener('pageshow', onStoreChange);
      };
    },
    readBuilderLocaleFromBrowser,
    () => initialLocale,
  );
}

export function appendLangToPayload<T extends Record<string, unknown>>(payload: T, locale: AppLocale): T & { lang: AppLocale } {
  return { ...payload, lang: locale };
}

/**
 * Localizes the browser-tab title on expat builder pages. The Czech SSR <title> stays intact
 * for cs and for crawlers (canonical expat entries are /en and /ua via hreflang).
 */
export function useBuilderDocumentTitle(locale: AppLocale, titles: { en: string; ua: string }) {
  const { en, ua } = titles;
  useEffect(() => {
    if (locale === 'cs') return;
    const title = locale === 'ua' ? ua : en;
    if (!title) return;
    const apply = () => {
      if (document.title !== title) document.title = title;
    };
    apply();
    // Next vloží český <title> z metadat až po hydrataci a náš by přepsal.
    const observer = new MutationObserver(apply);
    observer.observe(document.head, { childList: true, subtree: true, characterData: true });
    return () => observer.disconnect();
  }, [locale, en, ua]);
}

export function BuilderLocaleNotice({ contractType }: { contractType: ContractType }) {
  const locale = useBuilderLocale();
  const copy = useMemo(() => getBuilderCopy(contractType, locale), [contractType, locale]);
  const labels = useMemo(
    () => (locale === 'cs' ? null : getBuilderNoticeLabels(locale)),
    [locale],
  );

  if (locale === 'cs' || !labels) return null;

  const supported = isExpatContract(contractType);

  if (!supported) {
    return (
      <div className="site-frame pb-12">
        <div className="max-w-[65ch] space-y-2 text-sm leading-6 text-sand">
          <h2 className="text-lg">{locale === 'ua' ? 'Лише чеська форма' : 'Czech-only form'}</h2>
          <p>{getUnsupportedFormNotice(locale)}</p>
          <p className="text-sand-dim">{LEGAL_NOTICE[locale]}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="site-frame pb-12">
      <div className="max-w-[75ch] space-y-3 text-sm leading-6 text-sand">
        <h2 className="text-lg">{copy?.title ?? labels.guidedTitleFallback}</h2>
        <p>{copy?.description ?? getFallbackUiNotice(locale)}</p>
        <p>{LEGAL_NOTICE[locale]}</p>
        {contractType === 'lease' ? <p>{getLeaseUseNotice(locale)}</p> : null}
        {contractType === 'employment' || contractType === 'dpp' ? (
          <p>{getEmploymentWorkEligibilityNotice(locale)}</p>
        ) : null}
        <p className="text-sand-dim">{labels.safetyStrip}</p>
      </div>
      {copy ? (
        <dl className="mt-6 max-w-[75ch] space-y-3 text-sm leading-6 text-sand">
          {[
            { term: labels.steps, items: copy.steps },
            { term: labels.keyFields, items: copy.fields },
          ].map(({ term, items }) => (
            <div key={term}>
              <dt className="font-semibold text-cream">{term}</dt>
              <dd>
                {items.slice(0, 8).map((item, index) => (
                  <Fragment key={item}>
                    {index > 0 ? ', ' : null}
                    <span>{item}</span>
                  </Fragment>
                ))}
              </dd>
            </div>
          ))}
        </dl>
      ) : null}
    </div>
  );
}
