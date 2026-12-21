'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { resolveDocumentAccess } from '@/lib/document-access';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { normalizeLocale, withLocale, type AppLocale } from '@/lib/locale';
import PartnerNextSteps from '@/app/components/partners/PartnerNextSteps';
import CaseOfferCard from '@/app/components/cases/CaseOfferCard';
import type { PartnerContext, PublicPartnerOffer } from '@/lib/partners/types';
import type { CheckoutAnalyticsAttribution } from '@/lib/analytics-attribution';

type DownloadState = 'checking' | 'ready' | 'error';

type SuccessCopy = {
  purchaseFallback: string;
  missingTitle: string;
  missingBody: string;
  chooseDocument: string;
  checkingTitle: string;
  paidTitle: string;
  checkingBody: string;
  readyBody: string;
  generated: string;
  purchasedVariant: string;
  paidAmount: string;
  linkAvailability: string;
  preparing: string;
  downloadPdf: string;
  downloadDocx: string;
  pendingTitle: string;
  pendingBody: string;
  retry: string;
  support: string;
  included: string;
  downloadLink: string;
  archiveFallback: string;
  redownload: string;
  untilExpiry: string;
  myDocuments: string;
  home: string;
  days: (value: number) => string;
  daysFromPayment: (value: number) => string;
};

const SUCCESS_COPY: Record<AppLocale, SuccessCopy> = {
  cs: {
    purchaseFallback: 'Váš smluvní dokument',
    missingTitle: 'Stránka není dostupná',
    missingBody: 'Tato stránka je přístupná pouze po přesměrování z platební brány.',
    chooseDocument: 'Vybrat dokument',
    checkingTitle: 'Zpracováváme platbu',
    paidTitle: 'Platba přijata',
    checkingBody: 'Ověřujeme platbu, obvykle to trvá několik sekund.',
    readyBody: 'Dokument je připraven ke stažení.',
    generated: 'Generováno po ověřené platbě • Stripe',
    purchasedVariant: 'Zakoupená varianta',
    paidAmount: 'Zaplacená částka',
    linkAvailability: 'Dostupnost odkazu',
    preparing: 'Příprava dokumentu probíhá…',
    downloadPdf: 'Stáhnout PDF',
    downloadDocx: 'Stáhnout DOCX',
    pendingTitle: 'Platbu zatím nelze potvrdit',
    pendingBody: 'Odkaz ke stažení obdržíte e-mailem, nebo zkuste stránku obnovit za chvíli.',
    retry: 'Zkusit znovu',
    support: 'Kontaktovat podporu',
    included: 'Součást zakoupené varianty',
    downloadLink: '✓ Odkaz ke stažení',
    archiveFallback: 'dle zvolené varianty',
    redownload: '✓ Opakované stažení',
    untilExpiry: 'do vypršení odkazu',
    myDocuments: 'Moje dokumenty',
    home: 'Zpět na hlavní stránku',
    days: (value) => `${value} dní`,
    daysFromPayment: (value) => `${value} dní od zaplacení`,
  },
  en: {
    purchaseFallback: 'Your contract document',
    missingTitle: 'Page unavailable',
    missingBody: 'This page is available only after redirecting from the payment gateway.',
    chooseDocument: 'Choose a document',
    checkingTitle: 'Processing payment',
    paidTitle: 'Payment received',
    checkingBody: 'We are verifying the payment. This usually takes a few seconds.',
    readyBody: 'Your document is ready to download.',
    generated: 'Generated after verified payment • Stripe',
    purchasedVariant: 'Purchased version',
    paidAmount: 'Amount paid',
    linkAvailability: 'Link availability',
    preparing: 'Preparing the document…',
    downloadPdf: 'Download PDF',
    downloadDocx: 'Download DOCX',
    pendingTitle: 'Payment not yet confirmed',
    pendingBody: 'You will receive the download link by email, or refresh this page in a moment.',
    retry: 'Try again',
    support: 'Contact support',
    included: 'Included in your purchase',
    downloadLink: '✓ Download link',
    archiveFallback: 'according to the selected version',
    redownload: '✓ Repeat download',
    untilExpiry: 'until the link expires',
    myDocuments: 'My documents',
    home: 'Back to home page',
    days: (value) => `${value} days`,
    daysFromPayment: (value) => `${value} days after payment`,
  },
  ua: {
    purchaseFallback: 'Ваш договірний документ',
    missingTitle: 'Сторінка недоступна',
    missingBody: 'Ця сторінка доступна лише після перенаправлення з платіжного шлюзу.',
    chooseDocument: 'Вибрати документ',
    checkingTitle: 'Обробляємо платіж',
    paidTitle: 'Платіж отримано',
    checkingBody: 'Перевіряємо платіж. Зазвичай це займає кілька секунд.',
    readyBody: 'Документ готовий до завантаження.',
    generated: 'Створено після підтвердженої оплати • Stripe',
    purchasedVariant: 'Придбана версія',
    paidAmount: 'Сплачена сума',
    linkAvailability: 'Доступність посилання',
    preparing: 'Готуємо документ…',
    downloadPdf: 'Завантажити PDF',
    downloadDocx: 'Завантажити DOCX',
    pendingTitle: 'Платіж ще не підтверджено',
    pendingBody: 'Посилання для завантаження надійде електронною поштою. Також можна оновити сторінку за мить.',
    retry: 'Спробувати ще раз',
    support: 'Звернутися до підтримки',
    included: 'Входить до придбаної версії',
    downloadLink: '✓ Посилання для завантаження',
    archiveFallback: 'відповідно до вибраної версії',
    redownload: '✓ Повторне завантаження',
    untilExpiry: 'до завершення дії посилання',
    myDocuments: 'Мої документи',
    home: 'На головну сторінку',
    days: (value) => `${value} днів`,
    daysFromPayment: (value) => `${value} днів після оплати`,
  },
};

type SuccessStatusResponse = {
  status: 'pending' | 'paid' | 'error';
  tier?: 'basic' | 'complete';
  tierLabel?: string;
  packageKey?: string | null;
  packageLabel?: string | null;
  priceLabel?: string;
  archiveDays?: number;
  contractType?: string;
  contractName?: string;
  addOns?: string[];
  includedItems?: string[];
  partnerContext?: PartnerContext | null;
  partnerOffers?: PublicPartnerOffer[];
  partnerAttributionId?: string | null;
  analyticsAttribution?: CheckoutAnalyticsAttribution | null;
  lang?: AppLocale;
};

const pageShell = 'relative min-h-screen bg-transparent px-5 py-14 text-slate-200 sm:px-6 sm:py-16';

function SuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get('session_id');
  const queryToken = searchParams.get('token')?.trim() ?? '';
  const [token, setToken] = useState(queryToken);
  const [accessResolved, setAccessResolved] = useState(false);
  const [retryCount, setRetryCount] = useState(0);
  const queryLang = normalizeLocale(searchParams.get('lang'));
  const [dlState, setDlState] = useState<DownloadState>('checking');
  const [progress, setProgress] = useState(0);
  const [orderMeta, setOrderMeta] = useState<SuccessStatusResponse | null>(null);
  const lang = normalizeLocale(orderMeta?.lang ?? queryLang);
  const copy = SUCCESS_COPY[lang];
  const encodedSessionId = sessionId ? encodeURIComponent(sessionId) : null;

  useEffect(() => {
    const resolved = resolveDocumentAccess(new URL(window.location.href), sessionId ? `paid:${sessionId}` : '');
    const timer = window.setTimeout(() => {
      setToken(resolved);
      setAccessResolved(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [queryToken, sessionId]);

  const downloadUrl = useMemo(() => {
    if (!encodedSessionId || !token) return null;
    const langQuery = lang === 'cs' ? '' : `&lang=${encodeURIComponent(lang)}`;
    return `/stahnout?session_id=${encodedSessionId}${langQuery}#token=${encodeURIComponent(token)}`;
  }, [encodedSessionId, lang, token]);

  const docxDownloadUrl = useMemo(() => {
    if (!encodedSessionId || !token) return null;
    const langQuery = lang === 'cs' ? '' : `&lang=${encodeURIComponent(lang)}`;
    return `/stahnout?session_id=${encodedSessionId}${langQuery}&format=docx#token=${encodeURIComponent(token)}`;
  }, [encodedSessionId, lang, token]);

  const purchaseTitle =
    orderMeta?.packageLabel ?? orderMeta?.contractName ?? copy.purchaseFallback;

  useEffect(() => {
    if (!encodedSessionId || !sessionId) return;

    try {
      const existing = JSON.parse(localStorage.getItem('sh_orders') || '[]') as Array<{
        sessionId: string;
        date: string;
      }>;
      const alreadySaved = existing.some((order) => order.sessionId === sessionId);
      if (!alreadySaved) {
        const updated = [{ sessionId, date: new Date().toISOString(), lang }, ...existing].slice(0, 10);
        localStorage.setItem('sh_orders', JSON.stringify(updated));
      }
    } catch {
      // localStorage nemusí být dostupné
    }
  }, [encodedSessionId, sessionId, lang]);

  useEffect(() => {
    if (!encodedSessionId || !token || !accessResolved) return;

    const maxAttempts = 12;
    let cancelled = false;
    let attempt = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const controller = new AbortController();
    const deadline = setTimeout(() => {
      cancelled = true;
      controller.abort();
      clearTimeout(timer);
      setDlState('error');
    }, 30_000);

    async function checkStatus() {
      if (cancelled) return;

      setProgress(Math.min(90, Math.round((attempt / maxAttempts) * 90)));

      try {
        const res = await fetch('/api/contracts/status', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ sessionId, token }),
          cache: 'no-store',
          signal: controller.signal,
        });
        const data = (await res.json()) as SuccessStatusResponse;

        if (cancelled) return;

        if (res.ok && data.status === 'paid') {
          clearTimeout(deadline);
          setOrderMeta(data);
          setProgress(100);
          setDlState('ready');
        } else if (res.status === 401 || res.status === 403 || res.status === 404) {
          setDlState('error');
        } else if (attempt < maxAttempts) {
          attempt += 1;
          timer = setTimeout(checkStatus, 1500);
        } else {
          setDlState('error');
        }
      } catch {
        if (cancelled) return;
        if (attempt < maxAttempts) {
          attempt += 1;
          timer = setTimeout(checkStatus, 1500);
        } else {
          setDlState('error');
        }
      }
    }

    checkStatus();

    return () => {
      cancelled = true;
      controller.abort();
      clearTimeout(timer);
      clearTimeout(deadline);
    };
  }, [accessResolved, encodedSessionId, sessionId, token, retryCount]);

  if (!sessionId || (accessResolved && !token)) {
    return (
      <main lang={lang === 'ua' ? 'uk' : lang} className={pageShell}>
        <div className="mx-auto max-w-xl pt-20 text-center">
          <h1 className="mb-4 text-3xl font-semibold tracking-tight text-[#f4ecd6] [text-wrap:balance]">
            {copy.missingTitle}
          </h1>
          <p className="mb-8 text-sm text-slate-400">
            {copy.missingBody}
          </p>
          <Link
            href={withLocale('/', lang)}
            className="site-button-primary justify-center"
          >
            {copy.chooseDocument}
          </Link>
          <Link href={withLocale('/zakaznicka-zona', lang)} className="mt-5 block text-sm font-medium text-[#e3c57d] underline decoration-[#e3c57d]/40 underline-offset-4 transition hover:text-[#e8d092]">{copy.myDocuments}</Link>
        </div>
      </main>
    );
  }

  return (
    <main lang={lang === 'ua' ? 'uk' : lang} className={pageShell}>
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_8%,rgba(52,211,153,0.07),transparent_38%)]" />

      <div className="relative z-10 mx-auto max-w-xl">
        <div className="mb-10 text-center">
          <div
            className={`mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full text-4xl transition-all duration-500 ${
              dlState === 'ready'
                ? 'border border-emerald-400/30 bg-emerald-400/10 text-emerald-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.12),0_0_0_8px_rgba(52,211,153,0.06)]'
                : dlState === 'error'
                  ? 'border border-rose-400/30 bg-rose-400/10 text-rose-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
                  : 'border border-white/[0.12] bg-white/[0.05] shadow-[inset_0_1px_0_rgba(255,255,255,0.12)]'
            }`}
          >
            {dlState === 'checking' ? (
              <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-[#e8d092] border-t-transparent motion-reduce:animate-none" />
            ) : dlState === 'ready' ? (
              '✓'
            ) : (
              '⚠'
            )}
          </div>
          <h1 className="mb-3 text-4xl font-semibold tracking-tight text-[#f4ecd6] [text-wrap:balance] md:text-5xl">
            {dlState === 'checking' ? copy.checkingTitle : dlState === 'ready' ? copy.paidTitle : copy.pendingTitle}
          </h1>
          {dlState === 'checking' && (
            <div className="mb-4 px-4">
              <div className="mb-2 text-sm text-slate-300">
                {copy.checkingBody}
              </div>
              <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06] shadow-[inset_0_1px_2px_rgba(0,0,0,0.35)]">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#c9a852] to-[#e8d092] transition-[width] duration-700 ease-out"
                  style={{ width: `${Math.max(5, progress)}%` }}
                />
              </div>
            </div>
          )}
          {dlState === 'ready' && (
            <p className="text-sm text-slate-300">{copy.readyBody}</p>
          )}
        </div>

        <div className="mb-6 rounded-3xl border border-white/[0.1] lg-card p-6 sm:p-8">
          <div className="mb-6 flex items-center gap-4 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-5">
            <div className="flex-shrink-0 text-4xl">📄</div>
            <div>
              <div className="text-base font-semibold text-[#f4ecd6]">{purchaseTitle}</div>
              <div className="mt-1 text-xs font-medium uppercase tracking-[0.14em] text-slate-400">
                {copy.generated}
              </div>
            </div>
          </div>

          {orderMeta?.tierLabel && orderMeta?.priceLabel && (
            <div className="mb-6 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-4">
                <div className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                  {copy.purchasedVariant}
                </div>
                <div className="text-sm font-semibold tabular-nums text-slate-100">
                  {orderMeta.packageLabel ?? orderMeta.tierLabel}
                </div>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-4">
                <div className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                  {copy.paidAmount}
                </div>
                <div className="text-sm font-semibold tabular-nums text-slate-100">
                  {orderMeta.priceLabel}
                </div>
              </div>
              <div className="rounded-xl border border-white/[0.08] bg-white/[0.03] p-4">
                <div className="mb-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">
                  {copy.linkAvailability}
                </div>
                <div className="text-sm font-semibold tabular-nums text-slate-100">
                  {copy.days(orderMeta.archiveDays ?? 0)}
                </div>
              </div>
            </div>
          )}

          {dlState === 'checking' && (
            <div className="flex flex-col items-center justify-center gap-3 py-5">
              <p className="text-sm text-slate-300">
                {copy.preparing}
              </p>
            </div>
          )}

          {dlState === 'ready' && (
            <div className="space-y-3">
              <a
                href={downloadUrl ?? '#'}
                className="site-button-primary w-full justify-center"
              >
                {copy.downloadPdf}
              </a>
              {orderMeta?.addOns?.includes('docx') && docxDownloadUrl ? (
                <a
                  href={docxDownloadUrl}
                  className="site-button-secondary w-full justify-center"
                >
                  {copy.downloadDocx}
                </a>
              ) : null}
            </div>
          )}

          {dlState === 'error' && (
            <div className="rounded-2xl border border-rose-400/25 bg-rose-500/[0.08] p-5 text-center">
              <p className="mb-1 text-sm font-semibold text-rose-200">
                {copy.pendingTitle}
              </p>
              <p className="mb-4 text-xs leading-5 text-slate-300">
                {copy.pendingBody}
              </p>
              <div className="flex flex-col justify-center gap-2 sm:flex-row">
                <button
                  onClick={() => {
                    setDlState('checking');
                    setProgress(0);
                    setRetryCount((current) => current + 1);
                  }}
                  className="site-button-primary justify-center"
                >
                  {copy.retry}
                </button>
                <a
                  href="mailto:info@smlouvahned.cz"
                  className="site-button-secondary justify-center"
                >
                  {copy.support}
                </a>
              </div>
            </div>
          )}

          {/* Volitelné pokračování případu až po jediném ověření platby.
              Status už je známý z tohoto flow, takže nájem/auto nespouští druhý polling. */}
          {dlState === 'ready' && sessionId && token && lang === 'cs' && (
            orderMeta?.contractType === 'work_contract' ||
            orderMeta?.contractType === 'lease' ||
            orderMeta?.contractType === 'car_sale'
          ) ? (
            <CaseOfferCard
              sessionId={sessionId}
              token={token}
              packageKey={orderMeta.packageKey}
              tier={orderMeta.tier}
              contractType={orderMeta.contractType}
            />
          ) : null}

          {/* Navazující nabídka až po ověřené platbě, nikdy v checkoutu. */}
          {dlState === 'ready' && orderMeta?.partnerContext && orderMeta.partnerOffers ? (
            <PartnerNextSteps
              context={orderMeta.partnerContext}
              offers={orderMeta.partnerOffers}
              sourcePage="success"
              attributionId={orderMeta.partnerAttributionId}
              analyticsAttribution={orderMeta.analyticsAttribution}
            />
          ) : null}

          {orderMeta?.includedItems && orderMeta.includedItems.length > 0 && (
            <div className="mt-5 rounded-2xl border border-white/[0.08] bg-white/[0.03] p-4">
              <div className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#e3c57d]">
                {copy.included}
              </div>
              <ul className="space-y-1.5 text-sm text-slate-300">
                {orderMeta.includedItems.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="mt-0.5 text-[#e3c57d]">•</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-5 grid grid-cols-2 gap-2 text-center">
            <div className="rounded-xl border border-emerald-400/15 bg-emerald-400/[0.05] p-3">
              <div className="mb-0.5 text-xs font-semibold text-emerald-300">
                {copy.downloadLink}
              </div>
              <div className="text-xs tabular-nums text-slate-400">
                {orderMeta?.archiveDays
                  ? copy.daysFromPayment(orderMeta.archiveDays)
                  : copy.archiveFallback}
              </div>
            </div>
            <div className="rounded-xl border border-emerald-400/15 bg-emerald-400/[0.05] p-3">
              <div className="mb-0.5 text-xs font-semibold text-emerald-300">
                {copy.redownload}
              </div>
              <div className="text-xs text-slate-400">{copy.untilExpiry}</div>
            </div>
          </div>
        </div>

        <div className={`grid gap-3 ${lang === 'cs' ? 'sm:grid-cols-3' : 'sm:grid-cols-2'}`}>
          <Link
            href={withLocale('/zakaznicka-zona', lang)}
            className="lg-card lg-interactive rounded-2xl border border-white/[0.1] px-6 py-4 text-center text-sm font-semibold text-slate-100"
          >
            {copy.myDocuments}
          </Link>
          {lang === 'cs' ? (
            <Link
              href="/moje"
              className="lg-card lg-interactive rounded-2xl border border-white/[0.1] px-6 py-4 text-center text-sm font-semibold text-slate-100"
            >
              Můj účet
            </Link>
          ) : null}
          <Link
            href={withLocale('/', lang)}
            className="lg-card lg-interactive rounded-2xl border border-white/[0.1] px-6 py-4 text-center text-sm font-semibold text-slate-100"
          >
            {copy.home}
          </Link>
        </div>
      </div>
    </main>
  );
}

export default function SuccessPage() {
  return (
    <Suspense fallback={<main className={pageShell} />}>
      <SuccessContent />
    </Suspense>
  );
}
