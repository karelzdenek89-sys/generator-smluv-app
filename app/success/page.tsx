'use client';

import { Suspense, useEffect, useMemo, useState } from 'react';
import { DOCUMENT_SENDER } from '@/lib/email/sender';
import { resolveDocumentAccess } from '@/lib/document-access';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { normalizeLocale, withLocale, type AppLocale } from '@/lib/locale';
import { useBuilderDocumentTitle } from '@/app/components/BuilderLocaleNotice';
import PartnerNextSteps from '@/app/components/partners/PartnerNextSteps';
import CaseOfferCard from '@/app/components/cases/CaseOfferCard';
import type { PartnerContext, PublicPartnerOffer } from '@/lib/partners/types';
import type { CheckoutAnalyticsAttribution } from '@/lib/analytics-attribution';

type DownloadState = 'checking' | 'ready' | 'error' | 'unavailable';

type SuccessCopy = {
  purchaseFallback: string;
  missingTitle: string;
  missingBody: string;
  chooseDocument: string;
  checkingTitle: string;
  paidTitle: string;
  checkingBody: string;
  readyBody: string;
  archivedBody: string;
  generated: string;
  purchasedVariant: string;
  paidAmount: string;
  preparing: string;
  downloadPdf: string;
  downloadDocx: string;
  sender: string;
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
    archivedBody: 'Dokument přes tento odkaz otevřít nejde. Odkaz mohl vypršet; zkuste Moje dokumenty nebo odkaz z potvrzovacího e-mailu.',
    generated: 'Generováno po ověřené platbě • Stripe',
    purchasedVariant: 'Zakoupená varianta',
    paidAmount: 'Zaplacená částka',
    preparing: 'Příprava dokumentu probíhá…',
    downloadPdf: 'Stáhnout PDF',
    downloadDocx: 'Stáhnout DOCX',
    sender: 'Potvrzení objednávky hledejte v poště od',
    pendingTitle: 'Platbu zatím nelze potvrdit',
    pendingBody: 'Zkuste ověřit platbu znovu za chvíli. Pokud už peníze odešly, neplaťte znovu a napište nám.',
    retry: 'Zkusit znovu',
    support: 'Kontaktovat podporu',
    included: 'Součást zakoupené varianty',
    downloadLink: 'Odkaz ke stažení',
    archiveFallback: 'dle zvolené varianty',
    redownload: 'Opakované stažení',
    untilExpiry: 'do vypršení odkazu',
    myDocuments: 'Moje dokumenty',
    home: 'Zpět na hlavní stránku',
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
    archivedBody: 'This link does not open the document. It may have expired; try My documents or the link in your confirmation email.',
    generated: 'Generated after verified payment • Stripe',
    purchasedVariant: 'Purchased version',
    paidAmount: 'Amount paid',
    preparing: 'Preparing the document…',
    downloadPdf: 'Download PDF',
    downloadDocx: 'Download DOCX',
    sender: 'Look for the order confirmation email from',
    pendingTitle: 'Payment not yet confirmed',
    pendingBody: 'Try checking the payment again shortly. If you have been charged, contact us before paying again.',
    retry: 'Try again',
    support: 'Contact support',
    included: 'Included in your purchase',
    downloadLink: 'Download link',
    archiveFallback: 'according to the selected version',
    redownload: 'Repeat download',
    untilExpiry: 'until the link expires',
    myDocuments: 'My documents',
    home: 'Back to home page',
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
    archivedBody: 'За цим посиланням документ не відкривається. Можливо, строк його дії завершився; спробуйте розділ «Мої документи» або посилання з листа-підтвердження.',
    generated: 'Створено після підтвердженої оплати • Stripe',
    purchasedVariant: 'Придбана версія',
    paidAmount: 'Сплачена сума',
    preparing: 'Готуємо документ…',
    downloadPdf: 'Завантажити PDF',
    downloadDocx: 'Завантажити DOCX',
    sender: 'Шукайте підтвердження замовлення в листі від',
    pendingTitle: 'Платіж ще не підтверджено',
    pendingBody: 'Спробуйте перевірити оплату трохи пізніше. Якщо кошти вже списано, зверніться до нас, перш ніж платити ще раз.',
    retry: 'Спробувати ще раз',
    support: 'Звернутися до підтримки',
    included: 'Входить до придбаної версії',
    downloadLink: 'Посилання для завантаження',
    archiveFallback: 'відповідно до вибраної версії',
    redownload: 'Повторне завантаження',
    untilExpiry: 'до завершення дії посилання',
    myDocuments: 'Мої документи',
    home: 'На головну сторінку',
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

const TAB_TITLE = {
  en: 'Payment status and document download | SmlouvaHned',
  ua: 'Статус оплати та завантаження документа | SmlouvaHned',
};

const pageShell = 'site-page pb-20 pt-8 sm:pb-24 sm:pt-12';

/** Hlavička webu je na této stránce skrytá, proto vlastní cesta domů. */
function BrandLink({ lang }: { lang: AppLocale }) {
  return (
    <Link
      href={withLocale('/', lang)}
      className="inline-flex min-h-11 items-center text-[1.375rem] text-gold transition-colors hover:text-gold-light [font-family:var(--font-display-stack)]"
    >
      SmlouvaHned
    </Link>
  );
}

const quietLink = 'link-gold-elegant inline-flex min-h-11 items-center';
const factRow = 'flex items-baseline justify-between gap-6 py-3 [&>*]:min-w-0';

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
  useBuilderDocumentTitle(lang, TAB_TITLE);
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

  // Server bez ověřeného dokumentu vrací jen „zaplaceno“, bez varianty.
  const documentAvailable = dlState === 'ready' && Boolean(orderMeta?.tier);
  const needsRecovery = dlState === 'unavailable' || (dlState === 'ready' && !documentAvailable);
  const statusCopy = {
    checking: [copy.checkingTitle, copy.checkingBody],
    ready: [copy.paidTitle, documentAvailable ? copy.readyBody : copy.archivedBody],
    error: [copy.pendingTitle, copy.pendingBody],
    unavailable: [copy.missingTitle, copy.archivedBody],
  }[dlState];
  const purchaseTitle =
    orderMeta?.packageLabel ?? orderMeta?.contractName ?? copy.purchaseFallback;

  useEffect(() => {
    if (!encodedSessionId || !sessionId || dlState !== 'ready') return;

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
  }, [encodedSessionId, sessionId, lang, dlState]);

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
        } else if ([400, 401, 403, 404, 410].includes(res.status)) {
          clearTimeout(deadline);
          setDlState('unavailable');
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
        <div className="site-frame">
          <div className="max-w-xl">
            <BrandLink lang={lang} />
            <h1 className="site-heading-xl mt-12 sm:mt-16">{copy.missingTitle}</h1>
            <p className="site-body-lg mt-4">{copy.missingBody}</p>
            <div className="mt-8 flex flex-col gap-x-6 gap-y-3 sm:flex-row sm:items-center">
              <Link href={withLocale('/', lang)} className="site-button-primary">
                {copy.chooseDocument}
              </Link>
              <Link href={withLocale('/zakaznicka-zona', lang)} className={`${quietLink} justify-center`}>
                {copy.myDocuments}
              </Link>
            </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main lang={lang === 'ua' ? 'uk' : lang} className={pageShell}>
      <div className="site-frame">
        <div className="max-w-xl">
          <BrandLink lang={lang} />

          <div className="mt-12 sm:mt-16" aria-live="polite">
            <h1 className="site-heading-xl">
              {statusCopy[0]}
            </h1>
            <p className="site-body-lg mt-4">
              {statusCopy[1]}
            </p>
          </div>

          {dlState === 'ready' && (
            <p className="mt-4 text-base leading-relaxed text-sand">
              {copy.sender} <strong className="[overflow-wrap:anywhere]">{DOCUMENT_SENDER}</strong>.
            </p>
          )}

          {dlState === 'checking' && (
            <div className="mt-8">
              <div className="h-1 w-full overflow-hidden rounded-sm bg-navy-high" aria-hidden="true">
                <div
                  className="h-full bg-gold transition-[width] duration-700 ease-out"
                  style={{ width: `${Math.max(5, progress)}%` }}
                />
              </div>
              <p className="mt-3 text-sm text-sand-dim">{copy.preparing}</p>
            </div>
          )}

          {dlState === 'error' && (
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={() => {
                  setDlState('checking');
                  setProgress(0);
                  setRetryCount((current) => current + 1);
                }}
                className="site-button-primary"
              >
                {copy.retry}
              </button>
              <a href="mailto:info@smlouvahned.cz" className="site-button-secondary">
                {copy.support}
              </a>
            </div>
          )}

          {needsRecovery && (
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href={withLocale('/zakaznicka-zona', lang)} className="site-button-primary">{copy.myDocuments}</Link>
              <a href="mailto:info@smlouvahned.cz" className="site-button-secondary">{copy.support}</a>
            </div>
          )}

          {documentAvailable && (
            <div className="site-content-card mt-8 p-5 sm:p-8">
              <p className="text-lg font-semibold text-cream [overflow-wrap:anywhere]">{purchaseTitle}</p>
              <p className="mt-1 text-sm text-sand-dim">{copy.generated}</p>

              <div className="mt-6 flex flex-col gap-3">
                <a href={downloadUrl ?? '#'} className="site-button-primary w-full">
                  {copy.downloadPdf}
                </a>
                {orderMeta?.addOns?.includes('docx') && docxDownloadUrl ? (
                  <a href={docxDownloadUrl} className="site-button-secondary w-full">
                    {copy.downloadDocx}
                  </a>
                ) : null}
              </div>

              <dl className="rows mt-8 text-sm">
                {orderMeta?.tierLabel && orderMeta?.priceLabel ? (
                  <>
                    <div className={factRow}>
                      <dt className="text-sand-dim">{copy.purchasedVariant}</dt>
                      <dd className="text-right font-medium text-cream">{orderMeta.packageLabel ?? orderMeta.tierLabel}</dd>
                    </div>
                    <div className={factRow}>
                      <dt className="text-sand-dim">{copy.paidAmount}</dt>
                      <dd className="text-right font-medium tabular-nums text-cream">{orderMeta.priceLabel}</dd>
                    </div>
                  </>
                ) : null}
                <div className={factRow}>
                  <dt className="text-sand-dim">{copy.downloadLink}</dt>
                  <dd className="text-right font-medium tabular-nums text-cream">
                    {orderMeta?.archiveDays ? copy.daysFromPayment(orderMeta.archiveDays) : copy.archiveFallback}
                  </dd>
                </div>
                <div className={factRow}>
                  <dt className="text-sand-dim">{copy.redownload}</dt>
                  <dd className="text-right font-medium text-cream">{copy.untilExpiry}</dd>
                </div>
              </dl>
            </div>
          )}

          {orderMeta?.includedItems && orderMeta.includedItems.length > 0 && (
            <section className="mt-10">
              <h2 className="text-lg">{copy.included}</h2>
              <ul className="rows mt-4 text-base text-sand">
                {orderMeta.includedItems.map((item) => (
                  <li key={item} className="py-3">{item}</li>
                ))}
              </ul>
            </section>
          )}

          {/* Volitelné pokračování případu až po jediném ověření platby.
              Status už je známý z tohoto flow, takže nájem/auto nespouští druhý polling. */}
          {dlState === 'ready' && sessionId && token && lang === 'cs' && (
            orderMeta?.contractType === 'work_contract' ||
            orderMeta?.contractType === 'lease' ||
            orderMeta?.contractType === 'car_sale'
          ) ? (
            <div className="mt-10">
              <CaseOfferCard
                sessionId={sessionId}
                token={token}
                packageKey={orderMeta.packageKey}
                tier={orderMeta.tier}
                contractType={orderMeta.contractType}
              />
            </div>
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

          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-1">
            {!needsRecovery && (
              <Link href={withLocale('/zakaznicka-zona', lang)} className={quietLink}>
                {copy.myDocuments}
              </Link>
            )}
            {lang === 'cs' ? (
              <Link href="/moje" className={quietLink}>
                Můj účet
              </Link>
            ) : null}
            <Link href={withLocale('/', lang)} className={quietLink}>
              {copy.home}
            </Link>
          </div>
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
