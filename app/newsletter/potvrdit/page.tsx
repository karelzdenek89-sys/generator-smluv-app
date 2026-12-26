'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

const STORAGE_KEY = 'sh_newsletter_confirm';

export default function NewsletterConfirmationPage() {
  const [token, setToken] = useState('');
  const [state, setState] = useState<'ready' | 'confirming' | 'success' | 'error'>('ready');
  const [error, setError] = useState('');

  useEffect(() => {
    const url = new URL(window.location.href);
    let value = new URLSearchParams(url.hash.replace(/^#/, '')).get('token')?.trim() ?? '';
    // Token zmizí z adresy, ale obnovení stránky před potvrzením ho nesmí ztratit.
    try {
      if (value) sessionStorage.setItem(STORAGE_KEY, value);
      else value = sessionStorage.getItem(STORAGE_KEY) ?? '';
    } catch { /* úložiště nemusí být dostupné */ }
    url.hash = '';
    window.history.replaceState(null, '', `${url.pathname}${url.search}`);
    if (!/^[a-f0-9]{64}$/.test(value)) {
      setError('Potvrzovací odkaz je neplatný nebo neúplný.');
      setState('error');
      return;
    }
    setToken(value);
  }, []);

  async function confirmSubscription() {
    if (!token || state === 'confirming') return;
    setState('confirming');
    setError('');
    try {
      const response = await fetch('/api/newsletter/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token }),
      });
      const payload = (await response.json().catch(() => null)) as { error?: string } | null;
      if (!response.ok) throw new Error(payload?.error || 'Odběr se nepodařilo potvrdit.');
      setToken('');
      try { sessionStorage.removeItem(STORAGE_KEY); } catch { /* úložiště nemusí být dostupné */ }
      setState('success');
    } catch (confirmationError) {
      setError(confirmationError instanceof Error ? confirmationError.message : 'Odběr se nepodařilo potvrdit.');
      setState('error');
    }
  }

  return (
    <main className="site-page py-16 sm:py-20">
      <div className="site-frame">
        <div className="max-w-xl">
          <h1 className="site-heading-lg">Potvrzení odběru</h1>
          {state === 'success' ? (
            <p role="status" className="site-body-lg mt-4">Odběr praktických tipů SmlouvaHned je potvrzený.</p>
          ) : (
            <p className="site-body-lg mt-4">Odběr aktivujeme až po vašem výslovném potvrzení tlačítkem.</p>
          )}
          {state === 'error' ? <p role="alert" className="mt-4 text-base text-red-400">{error}</p> : null}
          {token && state !== 'success' ? (
            <button
              type="button"
              onClick={() => void confirmSubscription()}
              disabled={state === 'confirming'}
              className="site-button-primary mt-8 w-full sm:w-auto"
            >
              {state === 'confirming' ? 'Potvrzuji…' : 'Potvrdit odběr'}
            </button>
          ) : null}
          <div className="mt-6">
            <Link href="/" className="link-gold-elegant inline-flex min-h-11 items-center">Zpět na SmlouvaHned</Link>
          </div>
        </div>
      </div>
    </main>
  );
}
