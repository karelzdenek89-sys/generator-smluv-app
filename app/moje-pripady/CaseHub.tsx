'use client';

import Link from 'next/link';
import { useEffect, useState, type FormEvent } from 'react';
import { forgetCaseHubAccess, resolveCaseHubAccessFromLocation } from '@/lib/cases/hub-client-access';
import type { CaseKind } from '@/lib/cases/types';

 type CaseSummary = {
  id: string;
  kind: CaseKind;
  title: string;
  stage: string;
  stageLabel: string;
  deadline: string | null;
  nextStep: string;
  documentsCount: number;
  token: string;
  path: string;
  updatedAt: string;
};

type State = 'idle' | 'loading' | 'ready' | 'requesting' | 'requested' | 'error';

const KIND_LABEL: Record<CaseKind, string> = {
  work_order: 'Zakázka', rental: 'Pronájem', vehicle_transfer: 'Vozidlo',
};

function formatDate(value: string | null): string {
  if (!value) return 'Bez termínu';
  const date = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return 'Bez termínu';
  return date.toLocaleDateString('cs-CZ', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' });
}

export default function CaseHub() {
  const [access, setAccess] = useState('');
  const [state, setState] = useState<State>('idle');
  const [cases, setCases] = useState<CaseSummary[]>([]);
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  /** Přechodná chyba přehledu: přístup zůstává a načtení jde zopakovat. */
  const [loadError, setLoadError] = useState('');
  const [nextOffset, setNextOffset] = useState<number | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    const token = resolveCaseHubAccessFromLocation(new URL(window.location.href));
    const timer = window.setTimeout(() => {
      setAccess(token);
      setState(token ? 'loading' : 'idle');
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (state !== 'loading' || !access) return;
    let cancelled = false;
    const run = async () => {
      try {
        const response = await fetch('/api/cases/hub/resolve', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, cache: 'no-store', body: JSON.stringify({ token: access }),
        });
        const body = (await response.json().catch(() => ({}))) as { cases?: CaseSummary[]; nextOffset?: number | null; error?: string };
        if (cancelled) return;
        if (!response.ok) {
          setState('error');
          if (response.status === 403 || response.status === 400) {
            forgetCaseHubAccess();
            setAccess('');
            setMessage(body.error ?? 'Odkaz je neplatný nebo vypršel. Nechte si poslat nový.');
          } else {
            setLoadError(response.status === 429 ? 'Příliš mnoho požadavků. Zkuste to za chvíli.' : 'Přehled se nepodařilo načíst. Zkuste to prosím znovu.');
          }
          return;
        }
        setCases(body.cases ?? []);
        setNextOffset(body.nextOffset ?? null);
        setState('ready');
      } catch {
        if (!cancelled) {
          setState('error');
          setLoadError('Přehled se nepodařilo načíst. Zkuste to prosím znovu.');
        }
      }
    };
    void run();
    return () => { cancelled = true; };
  }, [state, access]);

  const loadMore = async () => {
    if (nextOffset === null || loadingMore) return;
    setLoadingMore(true);
    setMessage('');
    try {
      const response = await fetch('/api/cases/hub/resolve', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, cache: 'no-store',
        body: JSON.stringify({ token: access, offset: nextOffset }),
      });
      const body = await response.json() as { cases?: CaseSummary[]; nextOffset?: number | null; error?: string };
      if (!response.ok) {
        if (response.status === 403) { forgetCaseHubAccess(); setAccess(''); setCases([]); setState('error'); }
        throw new Error(body.error ?? 'Další případy se nepodařilo načíst.');
      }
      setCases((current) => [...new Map([...current, ...(body.cases ?? [])].map((item) => [item.id, item])).values()]);
      setNextOffset(body.nextOffset ?? null);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Další případy se nepodařilo načíst. Zkuste to znovu.');
    } finally { setLoadingMore(false); }
  };

  const requestLink = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = email.trim().toLowerCase();
    if (!value.includes('@')) {
      setMessage('Zadejte platný e-mail.');
      return;
    }
    setState('requesting');
    setMessage('');
    try {
      const response = await fetch('/api/cases/hub/request-link', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, cache: 'no-store', body: JSON.stringify({ email: value, company: '' }),
      });
      const body = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setState('error');
        setMessage(body.error ?? 'Odkaz se nepodařilo odeslat.');
        return;
      }
      setState('requested');
    } catch {
      setState('error');
      setMessage('Odkaz se nepodařilo odeslat. Zkuste to prosím znovu.');
    }
  };

  return (
    <main className="site-page">
      <div className="site-frame py-12 sm:py-20">
        <div className="max-w-3xl">
          <header>
            <h1 className="site-heading-xl">Moje případy</h1>
            <p className="site-body mt-4 max-w-[65ch]">Aktivní situace, důležité termíny a další kroky. Bez povinného účtu — přístup získáte bezpečným odkazem na e-mail, který jste použili u objednávky.</p>
          </header>

          {state === 'loading' ? (
            <div className="mt-12 flex min-h-48 items-center justify-center">
              <div className="h-8 w-8 animate-spin rounded-full border-2 border-gold border-t-transparent motion-reduce:animate-none" role="img" aria-label="Načítání" />
            </div>
          ) : null}

          {loadError ? (
            <section className="mt-10">
              <p role="alert" className="text-base leading-relaxed text-red-400">{loadError}</p>
              <button type="button" onClick={() => { setLoadError(''); setState('loading'); }} className="site-button-primary mt-5">Zkusit znovu</button>
            </section>
          ) : null}

          {state === 'ready' ? (
            <section className="mt-12" aria-labelledby="cases-title">
              <div className="flex items-baseline justify-between gap-6">
                <h2 id="cases-title" className="text-xl">Co právě řešíte</h2>
                <span className="shrink-0 text-sm tabular-nums text-sand-dim">{cases.length} {cases.length === 1 ? 'případ' : cases.length < 5 ? 'případy' : 'případů'}</span>
              </div>
              {cases.length === 0 ? (
                <div className="mt-4 border-y border-[var(--line)] py-8">
                  <h3 className="text-base">Žádný aktivní případ</h3>
                  <p className="site-body mt-2">Dokumenty můžete dál používat samostatně. Případ je vždy volitelný.</p>
                  <Link href="/zakaznicka-zona" className="site-button-primary mt-6">Moje dokumenty</Link>
                </div>
              ) : (
                <div className="rows mt-4">
                  {cases.map((item) => (
                    <article key={item.id} className="group relative flex flex-col gap-x-8 gap-y-4 py-6 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0 flex-1">
                        <h3 className="text-lg [overflow-wrap:anywhere] group-hover:!text-gold-light">{item.title}</h3>
                        <p className="mt-1 flex flex-wrap items-center gap-x-2 text-sm text-sand-dim">
                          <span>{KIND_LABEL[item.kind]}</span>
                          <span
                            aria-hidden="true"
                            className={`ml-1 h-2 w-2 shrink-0 ${item.stage === 'closed' ? 'rounded-[2px] bg-sand-dim' : 'rounded-full bg-gold'}`}
                          />
                          <span className="text-sand">{item.stageLabel}</span>
                        </p>
                        <dl className="mt-3 space-y-1 text-base text-sand">
                          <div className="flex gap-2"><dt className="max-w-[55%] shrink-0 text-sand-dim">Další krok</dt><dd className="min-w-0">{item.nextStep}</dd></div>
                          <div className="flex gap-2"><dt className="max-w-[55%] shrink-0 text-sand-dim">Termín</dt><dd className="tabular-nums">{formatDate(item.deadline)}</dd></div>
                          <div className="flex gap-2"><dt className="max-w-[55%] shrink-0 text-sand-dim">Dokumenty v případu</dt><dd className="tabular-nums">{item.documentsCount}</dd></div>
                        </dl>
                      </div>
                      {/* Odkaz pokrývá celý řádek, aby byl na mobilu snadno trefitelný. */}
                      <a
                        href={`${item.path}#access=${encodeURIComponent(item.token)}`}
                        aria-label={`Pokračovat: ${item.title}`}
                        className="link-gold-elegant inline-flex min-h-11 shrink-0 items-center self-start after:absolute after:inset-0 after:content-['']"
                      >
                        Pokračovat
                      </a>
                    </article>
                  ))}
                </div>
              )}
              {nextOffset !== null ? <button type="button" disabled={loadingMore} onClick={() => void loadMore()} className="site-button-secondary mt-8 w-full sm:w-auto">{loadingMore ? 'Načítám…' : 'Načíst další případy'}</button> : null}
              {message ? <p role="alert" className="mt-4 text-base leading-relaxed text-red-400">{message}</p> : null}
            </section>
          ) : null}

          {(state === 'idle' || state === 'requesting' || state === 'requested' || state === 'error') ? (
            <section className="site-content-card mt-10 max-w-xl p-5 sm:p-8" aria-labelledby="access-title">
              <h2 id="access-title" className="text-xl">Poslat bezpečný přístupový odkaz</h2>
              {state === 'requested' ? (
                <div role="status" className="mt-4 text-base leading-relaxed text-cream">Pokud jsou k tomuto e-mailu uložené případy, poslali jsme bezpečný návratový odkaz. Zkontrolujte i složku hromadné pošty.</div>
              ) : (
                <form onSubmit={requestLink} className="mt-6">
                  <label htmlFor="hub-email" className="site-form-label">E-mail z objednávky</label>
                  <input
                    id="hub-email"
                    type="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    autoComplete="email"
                    aria-invalid={message ? true : undefined}
                    aria-describedby={message ? 'hub-email-error' : undefined}
                    className="site-input"
                  />
                  <input type="text" name="company" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
                  {message ? <p id="hub-email-error" role="alert" className="mt-2 text-sm leading-relaxed text-red-400">{message}</p> : null}
                  <button type="submit" disabled={state === 'requesting'} className="site-button-primary mt-5 w-full">{state === 'requesting' ? 'Odesílám…' : 'Poslat přístupový odkaz'}</button>
                </form>
              )}
              <p className="mt-5 text-sm leading-relaxed text-sand-dim">Odpověď neprozrazuje, zda je e-mail v systému. Přístupový odkaz je funkční zpráva, ne přihlášení k marketingu.</p>
            </section>
          ) : null}

          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-1">
            <Link href="/moje" className="link-gold-elegant inline-flex min-h-11 items-center">Můj účet</Link>
            <Link href="/zakaznicka-zona" className="link-gold-elegant inline-flex min-h-11 items-center">Moje dokumenty</Link>
            {state === 'ready' ? <button type="button" onClick={() => { forgetCaseHubAccess(); setAccess(''); setCases([]); setState('idle'); }} className="link-gold-elegant min-h-11">Zavřít přístup v této kartě</button> : null}
          </div>
        </div>
      </div>
    </main>
  );
}
