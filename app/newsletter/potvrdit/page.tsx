'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

export default function NewsletterConfirmationPage() {
  const [token, setToken] = useState('');
  const [state, setState] = useState<'ready' | 'confirming' | 'success' | 'error'>('ready');
  const [error, setError] = useState('');

  useEffect(() => {
    const url = new URL(window.location.href);
    const value = new URLSearchParams(url.hash.replace(/^#/, '')).get('token')?.trim() ?? '';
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
      setState('success');
    } catch (confirmationError) {
      setError(confirmationError instanceof Error ? confirmationError.message : 'Odběr se nepodařilo potvrdit.');
      setState('error');
    }
  }

  return (
    <main className="min-h-screen bg-transparent px-5 py-16 text-slate-200 sm:px-6 sm:py-20">
      <div className="mx-auto max-w-lg rounded-3xl border border-white/[0.1] lg-card p-7 text-center sm:p-9">
        <h1 className="font-serif text-3xl font-semibold tracking-tight text-[#f4ecd6] [text-wrap:balance]">Potvrzení odběru</h1>
        {state === 'success' ? (
          <p className="mt-4 rounded-xl border border-emerald-400/25 bg-emerald-400/[0.08] px-4 py-3 text-sm font-medium text-emerald-200">Odběr praktických tipů SmlouvaHned je potvrzený.</p>
        ) : (
          <p className="mt-4 text-[15px] leading-7 text-slate-300">Odběr aktivujeme až po vašem výslovném potvrzení tlačítkem.</p>
        )}
        {state === 'error' ? <p role="alert" className="mt-4 rounded-xl border border-rose-400/20 bg-rose-500/[0.07] px-4 py-3 text-sm text-rose-200">{error}</p> : null}
        {token && state !== 'success' ? (
          <button
            type="button"
            onClick={() => void confirmSubscription()}
            disabled={state === 'confirming'}
            className="site-button-primary mt-6 w-full justify-center disabled:cursor-wait disabled:opacity-60"
          >
            {state === 'confirming' ? 'Potvrzuji…' : 'Potvrdit odběr'}
          </button>
        ) : null}
        <Link href="/" className="mt-5 inline-block text-sm font-medium text-[#e3c57d] underline decoration-[#e3c57d]/40 underline-offset-4 transition hover:text-[#e8d092]">
          Zpět na SmlouvaHned
        </Link>
      </div>
    </main>
  );
}
