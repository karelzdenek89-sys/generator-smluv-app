'use client';

import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { normalizeLocale, withLocale, type AppLocale } from '@/lib/locale';
import { useBuilderDocumentTitle } from '@/app/components/BuilderLocaleNotice';

type Order = {
  sessionId: string;
  contractName: string;
  packageLabel?: string | null;
  paidAt: string | null;
  tier: string;
  lang?: string;
  downloadToken?: string | null;
  archiveDays?: number;
  addOns?: string[];
  includedItems?: string[];
};

type LookupState = 'idle' | 'loading' | 'done' | 'error';
type LinkState = 'idle' | 'sending' | 'sent' | 'error';

const PORTAL_STORAGE_KEY = 'sh_orders_portal_access';
const PORTAL_CACHE_TTL_MS = 12 * 60 * 60 * 1000;

const COPY: Record<AppLocale, {
  title: string;
  intro: string;
  recoveryTitle: string;
  recoveryBody: string;
  email: string;
  sendLink: string;
  sendingLink: string;
  linkSent: string;
  singleFallback: string;
  verifyOne: string;
  session: string;
  show: string;
  downloadPdf: string;
  downloadDocx: string;
  loading: string;
  fallbackNote: string;
  invalidInput: string;
  invalidEmail: string;
  tooMany: string;
  invalidLink: string;
  notFound: string;
  loadFailed: string;
  requestFailed: string;
  emptyTitle: string;
  emptyBody: string;
  newDocument: string;
  found: (count: number) => string;
  linkValidity: string;
  important: string;
  retention: string;
  safeAccess: string;
  support: string;
  myCases: string;
  home: string;
  retry: string;
  documentLanguage: string;
  tierBasic: string;
  tierComplete: string;
}> = {
  cs: {
    title: 'Moje dokumenty',
    intro: 'Zakoupené dokumenty, které jsou ještě dostupné v online archivu. Přístup funguje bezpečným odkazem bez účtu a hesla.',
    recoveryTitle: 'Poslat nový přístupový odkaz',
    recoveryBody: 'Zadejte e-mail použitý při objednávce. Pokud jsou k němu dokumenty stále v online archivu, pošleme nový bezpečný odkaz.',
    email: 'E-mail z objednávky',
    sendLink: 'Poslat bezpečný odkaz',
    sendingLink: 'Odesílám…',
    linkSent: 'Pokud jsou k tomuto e-mailu dokumenty stále dostupné, poslali jsme nový bezpečný odkaz. Zkontrolujte i složku hromadné pošty.',
    singleFallback: 'Technická záloha: otevřít jeden dokument podle ID relace',
    verifyOne: 'Ověření jednoho dokumentu',
    session: 'ID relace (cs_…)',
    show: 'Zobrazit dokument',
    downloadPdf: 'Stáhnout PDF',
    downloadDocx: 'Stáhnout DOCX',
    loading: 'Ověřuji…',
    fallbackNote: 'ID relace je součástí odkazu ke stažení po nákupu. Pro běžnou obnovu přístupu doporučujeme bezpečný e-mailový odkaz výše.',
    invalidInput: 'Zadejte platný e-mail a ID relace začínající cs_.',
    invalidEmail: 'Zadejte platný e-mail.',
    tooMany: 'Příliš mnoho požadavků. Zkuste to za chvíli.',
    invalidLink: 'Bezpečný odkaz je neplatný nebo vypršel. Nechte si poslat nový.',
    notFound: 'Dokument nebyl nalezen nebo už není v online archivu.',
    loadFailed: 'Dokumenty se nepodařilo načíst. Zkuste to znovu.',
    requestFailed: 'Nový odkaz se nepodařilo vyžádat. Zkuste to prosím později.',
    emptyTitle: 'Žádné dostupné dokumenty',
    emptyBody: 'V online archivu nejsou pro tento přístup žádné aktuálně dostupné dokumenty.',
    newDocument: 'Vytvořit nový dokument',
    found: (count) => `Nalezeno: ${count}`,
    linkValidity: 'Dostupnost odkazu',
    important: 'Důležité',
    retention: 'Dostupnost online archivu závisí na zakoupené variantě. Dokument si po stažení uložte také do vlastního úložiště.',
    safeAccess: 'Bezpečný odkaz funguje jako přístupový klíč. Nepřeposílejte jej jiné osobě.',
    support: 'Máte-li potíže se stažením, napište na info@smlouvahned.cz.',
    myCases: 'Moje případy',
    home: 'Zpět na SmlouvaHned',
    retry: 'Zkusit znovu',
    documentLanguage: 'Jazyk dokumentu',
    tierBasic: 'Základní',
    tierComplete: 'Rozšířený',
  },
  en: {
    title: 'My documents',
    intro: 'Purchased documents that are still available in the online archive. Access uses a secure e-mail link without an account or password.',
    recoveryTitle: 'Send a new access link',
    recoveryBody: 'Enter the e-mail address used for the order. If documents are still available online, we will send a new secure access link.',
    email: 'Order e-mail',
    sendLink: 'Send secure access link',
    sendingLink: 'Sending…',
    linkSent: 'If documents are still available for this e-mail address, we sent a new secure access link. Please also check your spam folder.',
    singleFallback: 'Technical fallback: open one document using its Session ID',
    verifyOne: 'Open one document',
    session: 'Checkout Session ID (cs_…)',
    show: 'Show document',
    downloadPdf: 'Download PDF',
    downloadDocx: 'Download DOCX',
    loading: 'Checking…',
    fallbackNote: 'The Session ID is part of the download link created after purchase. For normal access recovery, use the secure e-mail link above.',
    invalidInput: 'Enter a valid e-mail address and a Session ID beginning with cs_.',
    invalidEmail: 'Enter a valid e-mail address.',
    tooMany: 'Too many requests. Please try again shortly.',
    invalidLink: 'The secure link is invalid or has expired. Request a new one.',
    notFound: 'The document was not found or is no longer available in the online archive.',
    loadFailed: 'We could not load your documents. Please try again.',
    requestFailed: 'We could not request a new link. Please try again later.',
    emptyTitle: 'No documents currently available',
    emptyBody: 'There are no documents currently available in the online archive for this access link.',
    newDocument: 'Create another document',
    found: (count) => `Found: ${count}`,
    linkValidity: 'Link availability',
    important: 'Important',
    retention: 'Online availability depends on the purchased version. After downloading, keep your own copy of the document as well.',
    safeAccess: 'The secure link works as an access key. Do not forward it to another person.',
    support: 'If you have trouble downloading a document, contact info@smlouvahned.cz.',
    myCases: 'My cases',
    home: 'Back to SmlouvaHned',
    retry: 'Try again',
    documentLanguage: 'Document language',
    tierBasic: 'Basic',
    tierComplete: 'Extended',
  },
  ua: {
    title: 'Мої документи',
    intro: 'Придбані документи, які ще доступні в онлайн-архіві. Доступ здійснюється через безпечне посилання з e-mail без облікового запису та пароля.',
    recoveryTitle: 'Надіслати нове посилання доступу',
    recoveryBody: 'Введіть e-mail, використаний під час замовлення. Якщо документи ще доступні онлайн, ми надішлемо нове безпечне посилання.',
    email: 'E-mail замовлення',
    sendLink: 'Надіслати безпечне посилання',
    sendingLink: 'Надсилаємо…',
    linkSent: 'Якщо для цього e-mail документи ще доступні, ми надіслали нове безпечне посилання. Перевірте також папку зі спамом.',
    singleFallback: 'Технічний резерв: відкрити один документ за ID сесії',
    verifyOne: 'Відкрити один документ',
    session: 'ID платіжної сесії (cs_…)',
    show: 'Показати документ',
    downloadPdf: 'Завантажити PDF',
    downloadDocx: 'Завантажити DOCX',
    loading: 'Перевіряємо…',
    fallbackNote: 'ID сесії є частиною посилання для завантаження після покупки. Для звичайного відновлення доступу використовуйте безпечне посилання через e-mail вище.',
    invalidInput: 'Введіть дійсний e-mail та ID сесії, що починається з cs_.',
    invalidEmail: 'Введіть дійсний e-mail.',
    tooMany: 'Забагато запитів. Спробуйте ще раз трохи пізніше.',
    invalidLink: 'Безпечне посилання недійсне або строк його дії завершився. Запросіть нове.',
    notFound: 'Документ не знайдено або він уже недоступний в онлайн-архіві.',
    loadFailed: 'Не вдалося завантажити документи. Спробуйте ще раз.',
    requestFailed: 'Не вдалося запросити нове посилання. Спробуйте пізніше.',
    emptyTitle: 'Немає доступних документів',
    emptyBody: 'Для цього посилання зараз немає документів, доступних в онлайн-архіві.',
    newDocument: 'Створити інший документ',
    found: (count) => `Знайдено: ${count}`,
    linkValidity: 'Доступність посилання',
    important: 'Важливо',
    retention: 'Строк онлайн-доступу залежить від придбаного варіанта. Після завантаження збережіть власну копію документа.',
    safeAccess: 'Безпечне посилання працює як ключ доступу. Не пересилайте його іншій особі.',
    support: 'Якщо виникли проблеми із завантаженням, напишіть на info@smlouvahned.cz.',
    myCases: 'Мої справи',
    home: 'Назад до SmlouvaHned',
    retry: 'Спробувати ще раз',
    documentLanguage: 'Мова документа',
    tierBasic: 'Базовий',
    tierComplete: 'Розширений',
  },
};

function normalizeDownloadLang(value?: string | null): AppLocale {
  return normalizeLocale(value);
}

function urlLocale(): AppLocale {
  if (typeof window === 'undefined') return 'cs';
  return normalizeLocale(new URLSearchParams(window.location.search).get('lang'));
}

function formatDate(iso: string | null, locale: AppLocale) {
  if (!iso) return '—';
  const lang = locale === 'ua' ? 'uk-UA' : locale === 'en' ? 'en-GB' : 'cs-CZ';
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? '—' : date.toLocaleString(lang, { dateStyle: 'medium', timeStyle: 'short' });
}

const TAB_TITLE = { en: 'My documents | SmlouvaHned', ua: 'Мої документи | SmlouvaHned' };

export default function CustomerZone() {
  const [locale, setLocale] = useState<AppLocale>('cs');
  const copy = COPY[locale];
  useBuilderDocumentTitle(locale, TAB_TITLE);
  const [portalAccess, setPortalAccess] = useState('');
  const [email, setEmail] = useState('');
  const [sessionId, setSessionId] = useState('');
  const [state, setState] = useState<LookupState>('idle');
  const [linkState, setLinkState] = useState<LinkState>('idle');
  const [orders, setOrders] = useState<Order[]>([]);
  const [downloadLang, setDownloadLang] = useState<Record<string, AppLocale>>({});
  const [errorMsg, setErrorMsg] = useState('');
  const [canRetry, setCanRetry] = useState(false);
  const [linkError, setLinkError] = useState('');
  /** Jen pro zobrazení: chyba patří k formuláři, který ji vyvolal. */
  const [fallbackUsed, setFallbackUsed] = useState(false);
  const autoFetchedAccess = useRef('');

  useEffect(() => {
    const currentUrl = new URL(window.location.href);
    const nextLocale = urlLocale();
    document.documentElement.lang = nextLocale === 'ua' ? 'uk' : nextLocale;

    const hashAccess = new URLSearchParams(currentUrl.hash.replace(/^#/, '')).get('access')?.trim() ?? '';
    const legacyAccess = currentUrl.searchParams.get('access')?.trim() ?? '';
    const supplied = hashAccess || legacyAccess;
    let access = supplied;
    let stored = false;
    try {
      if (supplied) {
        sessionStorage.setItem(PORTAL_STORAGE_KEY, JSON.stringify({ token: supplied, expiresAt: Date.now() + PORTAL_CACHE_TTL_MS }));
        stored = true;
      } else {
        const cached = JSON.parse(sessionStorage.getItem(PORTAL_STORAGE_KEY) || 'null') as { token?: string; expiresAt?: number } | null;
        if (cached && typeof cached.token === 'string' && typeof cached.expiresAt === 'number' && cached.expiresAt > Date.now()) access = cached.token;
        else sessionStorage.removeItem(PORTAL_STORAGE_KEY);
      }
    } catch {
      // Když je úložiště blokované, capability zůstane ve fragmentu URL.
    }
    if (legacyAccess) currentUrl.searchParams.delete('access');
    if (supplied) {
      currentUrl.hash = stored ? '' : `access=${encodeURIComponent(supplied)}`;
      window.history.replaceState(window.history.state, '', `${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`);
    }
    const timer = window.setTimeout(() => {
      setLocale(nextLocale);
      setPortalAccess(access);
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  const applyOrders = useCallback((nextOrders: Order[]) => {
    setOrders(nextOrders);
    setDownloadLang(Object.fromEntries(nextOrders.map((order) => [order.sessionId, normalizeDownloadLang(order.lang)])));
    const currentUrl = new URL(window.location.href);
    if (!currentUrl.searchParams.has('lang') && nextOrders[0]?.lang) {
      const detected = normalizeLocale(nextOrders[0].lang);
      if (detected !== 'cs') {
        currentUrl.searchParams.set('lang', detected);
        window.history.replaceState(window.history.state, '', `${currentUrl.pathname}${currentUrl.search}${currentUrl.hash}`);
        setLocale(detected);
        document.documentElement.lang = detected === 'ua' ? 'uk' : detected;
      }
    }
    setState('done');
  }, []);

  const fetchWithAccess = useCallback(async (access: string) => {
    setState('loading');
    setErrorMsg('');
    setCanRetry(false);
    try {
      const res = await fetch('/api/orders', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, cache: 'no-store', body: JSON.stringify({ access, locale: urlLocale() }),
      });
      const data = (await res.json().catch(() => ({}))) as { orders?: Order[] };
      if (res.status === 429) {
        setErrorMsg(COPY[urlLocale()].tooMany);
        setCanRetry(true);
        setState('error');
        return;
      }
      if (!res.ok) {
        const rejected = res.status === 400 || res.status === 401 || res.status === 403;
        setErrorMsg(rejected ? COPY[urlLocale()].invalidLink : COPY[urlLocale()].loadFailed);
        setCanRetry(!rejected);
        setState('error');
        return;
      }
      applyOrders(data.orders ?? []);
    } catch {
      setErrorMsg(COPY[urlLocale()].loadFailed);
      setCanRetry(true);
      setState('error');
    }
  }, [applyOrders]);

  useEffect(() => {
    if (!portalAccess || autoFetchedAccess.current === portalAccess) return;
    autoFetchedAccess.current = portalAccess;
    const timer = window.setTimeout(() => {
      void fetchWithAccess(portalAccess);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [portalAccess, fetchWithAccess]);

  const requestLink = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = email.trim().toLowerCase();
    if (!value.includes('@')) {
      setLinkError(copy.invalidEmail);
      setLinkState('error');
      return;
    }
    setLinkState('sending');
    setLinkError('');
    try {
      const res = await fetch('/api/orders/request-link', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, cache: 'no-store',
        body: JSON.stringify({ email: value, lang: locale, company: '' }),
      });
      if (res.status === 429) {
        setLinkError(copy.tooMany);
        setLinkState('error');
        return;
      }
      if (!res.ok) {
        setLinkError(copy.requestFailed);
        setLinkState('error');
        return;
      }
      setLinkState('sent');
    } catch {
      setLinkError(copy.requestFailed);
      setLinkState('error');
    }
  };

  const handleSessionLookup = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();
    const trimmedSession = sessionId.trim();
    if (!trimmedEmail.includes('@') || !/^cs_[A-Za-z0-9_]{10,200}$/.test(trimmedSession)) {
      setErrorMsg(copy.invalidInput);
      return;
    }
    setState('loading');
    setErrorMsg('');
    try {
      const res = await fetch('/api/orders', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, cache: 'no-store',
        body: JSON.stringify({ email: trimmedEmail, sessionId: trimmedSession, locale }),
      });
      const data = (await res.json().catch(() => ({}))) as { orders?: Order[] };
      if (res.status === 429) {
        setErrorMsg(copy.tooMany);
        setState('error');
        return;
      }
      if (!res.ok || !data.orders?.length) {
        setErrorMsg(copy.notFound);
        setState('error');
        return;
      }
      applyOrders(data.orders);
    } catch {
      setErrorMsg(copy.loadFailed);
      setState('error');
    }
  };

  const downloadUrl = (order: Order, format: 'pdf' | 'docx' = 'pdf') => {
    const lang = downloadLang[order.sessionId] ?? normalizeDownloadLang(order.lang);
    // Čeština se do adresy píše jen u cizojazyčné objednávky, jinak by se použil její jazyk.
    const langQuery = lang === 'cs' && normalizeDownloadLang(order.lang) === 'cs' ? '' : `&lang=${encodeURIComponent(lang)}`;
    const formatQuery = format === 'docx' ? '&format=docx' : '';
    const tokenFragment = order.downloadToken ? `#token=${encodeURIComponent(order.downloadToken)}` : '';
    return `/stahnout?session_id=${encodeURIComponent(order.sessionId)}${langQuery}${formatQuery}${tokenFragment}`;
  };

  const hasOrders = state === 'done' && orders.length > 0;
  const portalLoading = state === 'loading' && !fallbackUsed;
  const portalError = state === 'error' && !fallbackUsed && errorMsg;

  return (
    <main lang={locale === 'ua' ? 'uk' : locale} className="site-page py-8 sm:py-12">
      <div className="site-frame">
        <div className="max-w-xl">
          <Link
            href={withLocale('/', locale)}
            aria-label={copy.home}
            className="inline-flex min-h-11 items-center text-[1.375rem] text-gold transition-colors hover:text-gold-light [font-family:var(--font-display-stack)]"
          >
            SmlouvaHned
          </Link>

          <header className="mt-12 sm:mt-16">
            <h1 className="site-heading-xl">{copy.title}</h1>
            <p className="site-body-lg mt-4">{copy.intro}</p>
          </header>

          {portalLoading ? (
            <p role="status" className="mt-8 text-base text-sand">{copy.loading}</p>
          ) : null}
          {portalError ? (
            <div className="mt-8">
              <p role="alert" className="text-base text-red-400">{errorMsg}</p>
              {canRetry && portalAccess ? (
                <button type="button" onClick={() => void fetchWithAccess(portalAccess)} className="site-button-secondary mt-5">{copy.retry}</button>
              ) : null}
            </div>
          ) : null}

          {state === 'done' && orders.length === 0 ? (
            <section className="mt-10 border-y border-[var(--line)] py-8">
              <h2 className="text-xl">{copy.emptyTitle}</h2>
              <p className="site-body mt-2">{copy.emptyBody}</p>
              <Link href={withLocale('/', locale)} className="site-button-secondary mt-6">{copy.newDocument}</Link>
            </section>
          ) : null}

          {hasOrders ? (
            <section className="mt-10" aria-label={copy.title}>
              <p className="mb-3 text-sm tabular-nums text-sand-dim">{copy.found(orders.length)}</p>
              <div className="rows">
                {orders.map((order) => {
                  const hasDocx = order.addOns?.includes('docx') ?? false;
                  const ttl = order.archiveDays ? `${order.archiveDays} ${locale === 'en' ? 'days' : locale === 'ua' ? 'днів' : 'dní'}` : '—';
                  return (
                    <article key={order.sessionId} className="py-6">
                      <h2 className="text-lg">{order.packageLabel ?? order.contractName}</h2>
                      <p className="mt-1 text-sm tabular-nums text-sand">
                        {order.tier === 'basic' ? copy.tierBasic : copy.tierComplete}, {formatDate(order.paidAt, locale)}
                      </p>
                      <p className="mt-1 text-sm tabular-nums text-sand-dim">{copy.linkValidity}: {ttl}</p>
                      {order.includedItems?.length ? (
                        <ul className="mt-3 list-disc space-y-1 pl-5 text-sm text-sand marker:text-gold">
                          {order.includedItems.map((item) => <li key={item}>{item}</li>)}
                        </ul>
                      ) : null}
                      <div className="mt-4 flex flex-wrap items-center gap-3">
                        <a href={downloadUrl(order)} className={orders.length === 1 ? 'site-button-primary' : 'site-button-secondary'}>{copy.downloadPdf}</a>
                        {hasDocx ? <a href={downloadUrl(order, 'docx')} className="site-button-secondary">{copy.downloadDocx}</a> : null}
                        <select aria-label={copy.documentLanguage} value={downloadLang[order.sessionId] ?? normalizeDownloadLang(order.lang)} onChange={(event) => setDownloadLang((prev) => ({ ...prev, [order.sessionId]: normalizeDownloadLang(event.target.value) }))} className="site-input !w-auto">
                          <option value="cs">CS</option><option value="en">EN</option><option value="ua">UA</option>
                        </select>
                      </div>
                      <p className="mt-3 truncate text-xs text-sand-dim">{order.sessionId}</p>
                    </article>
                  );
                })}
              </div>
            </section>
          ) : null}

          <section className="mt-12" aria-labelledby="portal-recovery-title">
            <h2 id="portal-recovery-title" className="text-xl">{copy.recoveryTitle}</h2>
            <p className="site-body mt-2">{copy.recoveryBody}</p>
            {linkState === 'sent' ? (
              <p role="status" className="mt-6 border-l-2 border-gold pl-4 text-base leading-relaxed text-cream">{copy.linkSent}</p>
            ) : (
              <form onSubmit={requestLink} className="mt-6">
                <label htmlFor="portal-email" className="site-form-label">{copy.email}</label>
                <input
                  id="portal-email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  autoComplete="email"
                  aria-invalid={linkState === 'error' ? true : undefined}
                  aria-describedby={linkState === 'error' ? 'portal-email-error' : undefined}
                  className="site-input"
                />
                <input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
                {linkState === 'error' ? <p id="portal-email-error" role="alert" className="mt-2 text-sm text-red-400">{linkError}</p> : null}
                <button type="submit" disabled={linkState === 'sending'} className={`${hasOrders ? 'site-button-secondary' : 'site-button-primary'} mt-4 w-full sm:w-auto`}>{linkState === 'sending' ? copy.sendingLink : copy.sendLink}</button>
              </form>
            )}
          </section>

          <details className="fold mt-12">
            <summary><span className="fold__title">{copy.singleFallback}</span></summary>
            <div className="fold__body">
              <p className="text-sm leading-relaxed text-sand-dim">{copy.fallbackNote}</p>
              <form
                onSubmit={(event) => {
                  setFallbackUsed(true);
                  void handleSessionLookup(event);
                }}
                aria-label={copy.verifyOne}
                className="mt-4 space-y-4"
              >
                <div>
                  <label htmlFor="lookup-email" className="site-form-label">{copy.email}</label>
                  <input id="lookup-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" className="site-input" />
                </div>
                <div>
                  <label htmlFor="lookup-session" className="site-form-label">{copy.session}</label>
                  <input id="lookup-session" type="text" value={sessionId} onChange={(event) => setSessionId(event.target.value)} autoComplete="off" className="site-input" />
                </div>
                {fallbackUsed && errorMsg ? <p role="alert" className="text-sm text-red-400">{errorMsg}</p> : null}
                <button type="submit" disabled={state === 'loading'} className="site-button-secondary w-full sm:w-auto">{state === 'loading' ? copy.loading : copy.show}</button>
              </form>
            </div>
          </details>

          <aside className="mt-12">
            <h2 className="text-base">{copy.important}</h2>
            <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-sand marker:text-gold">
              <li>{copy.retention}</li>
              <li>{copy.safeAccess}</li>
              <li>{copy.support}</li>
            </ul>
          </aside>

          <nav className="mt-10 flex flex-wrap gap-x-6 border-t border-[var(--line)] pt-4" aria-label="SmlouvaHned">
            {locale === 'cs' ? (
              <>
                <Link href="/moje" className="link-gold-elegant inline-flex min-h-11 items-center">Můj účet</Link>
                <Link href="/moje-pripady" className="link-gold-elegant inline-flex min-h-11 items-center">{copy.myCases}</Link>
              </>
            ) : null}
            <Link href={withLocale('/', locale)} className="link-gold-elegant inline-flex min-h-11 items-center">{copy.home}</Link>
          </nav>
        </div>
      </div>
    </main>
  );
}
