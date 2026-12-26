'use client';

import Link from 'next/link';
import { useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';

type State = 'loading' | 'confirmed' | 'unsubscribed' | 'error';

export default function LegislationWatchManager({ sendingEnabled }: { sendingEnabled: boolean }) {
  const searchParams = useSearchParams();
  const id = searchParams.get('id')?.trim() ?? '';
  const [token, setToken] = useState('');
  const [state, setState] = useState<State>('loading');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const pending = useRef(false);

  useEffect(() => {
    if (!id) {
      const timer = window.setTimeout(() => { setState('error'); setMessage('Chybí identifikátor upozornění.'); }, 0);
      return () => window.clearTimeout(timer);
    }
    const url = new URL(window.location.href);
    const fromHash = new URLSearchParams(url.hash.replace(/^#/, '')).get('access')?.trim() ?? '';
    const key = `sh_legal_watch:${id}`;
    let access = fromHash;
    let stored = false;
    try {
      if (fromHash) {
        sessionStorage.setItem(key, fromHash);
        stored = true;
      } else access = sessionStorage.getItem(key) ?? '';
    } catch { /* storage may be blocked */ }
    if (fromHash && stored) {
      url.hash = '';
      window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}`);
    }
    const timer = window.setTimeout(() => {
      setToken(access);
      if (!access) {
        setState('error');
        setMessage('Přístupový odkaz je neplatný nebo už není dostupný.');
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, [id]);

  useEffect(() => {
    if (!id || !token || state !== 'loading') return;
    let cancelled = false;
    const run = async () => {
      try {
        const response = await fetch('/api/legal-watch/manage', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, cache: 'no-store', body: JSON.stringify({ id, token, action: 'confirm' }),
        });
        const body = (await response.json().catch(() => ({}))) as { status?: string; error?: string };
        if (cancelled) return;
        if (!response.ok) {
          setState('error');
          setMessage(body.error ?? 'Upozornění se nepodařilo potvrdit.');
          return;
        }
        setState('confirmed');
      } catch {
        if (!cancelled) {
          setState('error');
          setMessage('Upozornění se nepodařilo potvrdit. Zkuste odkaz otevřít znovu.');
        }
      }
    };
    void run();
    return () => { cancelled = true; };
  }, [id, token, state]);

  const unsubscribe = async () => {
    if (!id || !token || pending.current) return;
    pending.current = true;
    setBusy(true);
    setMessage('');
    try {
      const response = await fetch('/api/legal-watch/manage', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, cache: 'no-store', body: JSON.stringify({ id, token, action: 'unsubscribe' }),
      });
      if (!response.ok) {
        setMessage('Upozornění se nepodařilo zrušit.');
        return;
      }
      try { sessionStorage.removeItem(`sh_legal_watch:${id}`); } catch { /* ignore */ }
      setState('unsubscribed');
    } catch {
      setMessage('Upozornění se nepodařilo zrušit.');
    } finally {
      pending.current = false;
      setBusy(false);
    }
  };

  return (
    <main className="site-page">
      <div className="site-frame py-16 md:py-24">
        <div className="max-w-xl">
          <Link href="/zmeny-2027" className="link-gold-elegant inline-flex min-h-11 items-center">Zpět na legislativní radar</Link>
          <div className="mt-6" aria-live="polite" aria-busy={state === 'loading'}>
            {state === 'loading' ? (
              <>
                <h1 className="text-[2rem] leading-[1.15]">Potvrzujeme upozornění</h1>
                <p className="mt-4 text-base text-sand">Ověřujeme bezpečný odkaz…</p>
              </>
            ) : null}
            {state === 'confirmed' ? (
              <>
                <h1 className="text-[2rem] leading-[1.15]">{sendingEnabled ? 'Sledování je aktivní' : 'Upozornění teď neposíláme'}</h1>
                <p className="mt-4 text-base leading-relaxed text-sand">
                  {sendingEnabled
                    ? 'E-mail pošleme pouze při významné změně sledovaného statusu nebo data účinnosti. Nejde o newsletter ani marketingový souhlas.'
                    : 'Aktuální stav najdete v legislativním radaru. Odběr můžete zrušit.'}
                </p>
                <button type="button" onClick={unsubscribe} disabled={busy} className="site-button-secondary mt-7">{busy ? 'Ruším…' : 'Zrušit toto upozornění'}</button>
              </>
            ) : null}
            {state === 'unsubscribed' ? (
              <>
                <h1 className="text-[2rem] leading-[1.15]">Upozornění bylo zrušeno</h1>
                <p className="mt-4 text-base leading-relaxed text-sand">K této sledované změně už další funkční e-maily nepošleme.</p>
              </>
            ) : null}
            {state === 'error' ? (
              <>
                <h1 className="text-[2rem] leading-[1.15]">Odkaz nelze použít</h1>
                <p className="mt-4 text-base leading-relaxed text-sand">{message || 'Odkaz je neplatný nebo vypršel.'}</p>
              </>
            ) : null}
            {state !== 'error' && message ? <p role="alert" className="mt-4 text-base text-red-400">{message}</p> : null}
          </div>
        </div>
      </div>
    </main>
  );
}
