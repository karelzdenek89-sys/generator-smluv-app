'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { resolveDocumentAccess } from '@/lib/document-access';
import Link from 'next/link';
import PartnerNextSteps from '@/app/components/partners/PartnerNextSteps';
import type { CheckoutAnalyticsAttribution } from '@/lib/analytics-attribution';
import type { PartnerContext, PublicPartnerOffer } from '@/lib/partners/types';
import { normalizeLocale, withLocale, type AppLocale } from '@/lib/locale';
import { useBuilderDocumentTitle } from '@/app/components/BuilderLocaleNotice';

const DOWNLOAD_COPY: Record<AppLocale, {
  title: string;
  preparing: string;
  ready: string;
  invalidLink: string;
  prepareError: string;
  downloadError: string;
  retry: string;
  customerZone: string;
}> = {
  cs: {
    title: 'Bezpečné stažení dokumentu',
    preparing: 'Připravuji váš dokument…',
    ready: 'Stahování bylo zahájeno. Pokud se nespustilo, použijte tlačítko níže.',
    invalidLink: 'Odkaz ke stažení je neplatný, neúplný nebo vypršel. Zkuste odkaz z potvrzovacího e-mailu nebo otevřete zákaznickou zónu.',
    prepareError: 'Dokument se nepodařilo připravit.',
    downloadError: 'Dokument se nepodařilo stáhnout.',
    retry: 'Stáhnout znovu',
    customerZone: 'Přejít do zákaznické zóny',
  },
  en: {
    title: 'Secure document download',
    preparing: 'Preparing your document…',
    ready: 'The download has started. If it did not start, use the button below.',
    invalidLink: 'The download link is invalid, incomplete or expired. Use the link in your confirmation email or open My documents.',
    prepareError: 'We could not prepare the document.',
    downloadError: 'We could not download the document.',
    retry: 'Download again',
    customerZone: 'Go to my documents',
  },
  ua: {
    title: 'Безпечне завантаження документа',
    preparing: 'Готуємо ваш документ…',
    ready: 'Завантаження розпочато. Якщо воно не почалося, скористайтеся кнопкою нижче.',
    invalidLink: 'Посилання недійсне, неповне або термін його дії минув. Скористайтеся посиланням із листа-підтвердження або відкрийте розділ «Мої документи».',
    prepareError: 'Не вдалося підготувати документ.',
    downloadError: 'Не вдалося завантажити документ.',
    retry: 'Завантажити ще раз',
    customerZone: 'Перейти до моїх документів',
  },
};

type PaidDownloadRequest = {
  kind: 'paid';
  sessionId: string;
  token: string;
  lang: AppLocale;
  /** Jazyk je v adrese; bez něj platí jazyk objednávky. */
  langRequested: boolean;
  format: 'pdf' | 'docx';
};

type FreeDownloadRequest = {
  kind: 'free';
  freeId: string;
  token: string;
  lang: AppLocale;
  format: 'pdf';
};

const TAB_TITLE = {
  en: 'Secure document download | SmlouvaHned',
  ua: 'Безпечне завантаження документа | SmlouvaHned',
};

type DownloadRequest = PaidDownloadRequest | FreeDownloadRequest;

export default function SecureDownloadPage() {
  const [request, setRequest] = useState<DownloadRequest | null>(null);
  const [locale, setLocale] = useState<AppLocale>('cs');
  const [state, setState] = useState<'preparing' | 'ready' | 'error'>('preparing');
  const [error, setError] = useState('');
  const [partnerResult, setPartnerResult] = useState<{
    context: PartnerContext;
    offers: PublicPartnerOffer[];
    attributionId?: string | null;
    analyticsAttribution?: CheckoutAnalyticsAttribution | null;
  } | null>(null);
  const startedFor = useRef('');

  useEffect(() => {
    const url = new URL(window.location.href);
    const sessionId = url.searchParams.get('session_id')?.trim() ?? '';
    const freeId = url.searchParams.get('free_id')?.trim() ?? '';
    const lang = normalizeLocale(url.searchParams.get('lang'));
    const initialCopy = DOWNLOAD_COPY[lang];
    setLocale(lang);
    const format = url.searchParams.get('format') === 'docx' ? 'docx' : 'pdf';
    const token = resolveDocumentAccess(url, sessionId && !freeId ? `paid:${sessionId}` : freeId && !sessionId ? `free:${freeId}` : '');
    if (!token || (!sessionId && !freeId) || (sessionId && freeId)) {
      setError(initialCopy.invalidLink);
      setState('error');
      return;
    }
    if (freeId) {
      setRequest({ kind: 'free', token, freeId, lang, format: 'pdf' });
    } else {
      setRequest({ kind: 'paid', token, sessionId, lang, langRequested: url.searchParams.has('lang'), format });
    }
  }, []);

  const startDownload = useCallback(async () => {
    if (!request) return;
    const requestCopy = DOWNLOAD_COPY[request.lang];
    setState('preparing');
    setError('');
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), 30_000);
    try {
      const response = await fetch(
        request.kind === 'free' ? '/api/contracts/free/download' : '/api/contracts/download',
        {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(request.kind === 'free'
          ? { freeId: request.freeId, token: request.token }
          : {
              sessionId: request.sessionId,
              token: request.token,
              ...(request.langRequested ? { lang: request.lang } : {}),
              format: request.format,
            }),
        cache: 'no-store',
        signal: controller.signal,
      });
      if (request.kind === 'paid' && [400, 404, 410].includes(response.status)) {
        setRequest(null);
        setError(requestCopy.invalidLink);
        setState('error');
        return;
      }
      if (!response.ok) {
        const payload = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(request.lang === 'cs' && payload?.error ? payload.error : requestCopy.prepareError);
      }
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const disposition = response.headers.get('content-disposition') ?? '';
      const fileName = disposition.match(/filename="([^"]+)"/i)?.[1]
        ?? `smlouva.${request.format}`;
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = fileName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(objectUrl), 30_000);
      setState('ready');
    } catch (downloadError) {
      // TypeError hlásí prohlížeč při výpadku sítě, a to anglicky.
      const ownMessage = !controller.signal.aborted && downloadError instanceof Error && !(downloadError instanceof TypeError);
      setError(ownMessage ? downloadError.message : requestCopy.downloadError);
      setState('error');
    } finally {
      window.clearTimeout(timeout);
    }
  }, [request]);

  useEffect(() => {
    if (!request) return;
    const key = request.kind === 'free'
      ? `${request.freeId}:pdf`
      : `${request.sessionId}:${request.format}`;
    if (startedFor.current === key) return;
    startedFor.current = key;
    void startDownload();
  }, [request, startDownload]);

  useEffect(() => {
    if (!request || state !== 'ready') return;
    let cancelled = false;
    void fetch(request.kind === 'free' ? '/api/contracts/free/status' : '/api/contracts/status', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(request.kind === 'free'
        ? { freeId: request.freeId, token: request.token }
        : { sessionId: request.sessionId, token: request.token }),
      cache: 'no-store',
    })
      .then((response) => response.ok ? response.json() : null)
      .then((data: {
        partnerContext?: PartnerContext;
        partnerOffers?: PublicPartnerOffer[];
        partnerAttributionId?: string | null;
        analyticsAttribution?: CheckoutAnalyticsAttribution | null;
      } | null) => {
        if (!cancelled && data?.partnerContext && Array.isArray(data.partnerOffers)) {
          setPartnerResult({
            context: data.partnerContext,
            offers: data.partnerOffers,
            attributionId: data.partnerAttributionId,
            analyticsAttribution: data.analyticsAttribution,
          });
        }
      })
      .catch(() => {
        // Partner lookup is optional and must never affect a successful download.
      });
    return () => { cancelled = true; };
  }, [request, state]);

  const copy = DOWNLOAD_COPY[locale];
  useBuilderDocumentTitle(locale, TAB_TITLE);

  return (
    <main lang={locale === 'ua' ? 'uk' : locale} className="site-page py-16 sm:py-24">
      <div className="site-frame">
        <div className="max-w-xl">
          <h1 className="site-heading-lg">{copy.title}</h1>
          <div className="mt-4 min-h-14">
            {state === 'preparing' ? <p role="status" className="site-body">{copy.preparing}</p> : null}
            {state === 'ready' ? <p role="status" className="site-body">{copy.ready}</p> : null}
            {state === 'error' ? <p role="alert" className="text-base leading-relaxed text-red-400">{error}</p> : null}
          </div>
          <div className="mt-6 flex flex-col gap-x-6 gap-y-3 sm:flex-row sm:items-center">
            {request ? (
              <button
                type="button"
                onClick={() => void startDownload()}
                disabled={state === 'preparing'}
                className="site-button-primary"
              >
                {copy.retry}
              </button>
            ) : null}
            <Link
              href={withLocale('/zakaznicka-zona', locale)}
              className={request ? 'link-gold-elegant inline-flex min-h-11 items-center justify-center' : 'site-button-primary'}
            >
              {copy.customerZone}
            </Link>
          </div>
        </div>

        {/* Kontext i nabídky vrací server až po ověření platby a download tokenu. */}
        {state === 'ready' && partnerResult ? (
          <div className="mt-12 max-w-xl">
            <PartnerNextSteps
              context={partnerResult.context}
              offers={partnerResult.offers}
              sourcePage="download"
              attributionId={partnerResult.attributionId}
              analyticsAttribution={partnerResult.analyticsAttribution}
            />
          </div>
        ) : null}
      </div>
    </main>
  );
}
