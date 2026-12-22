'use client';

import { useState, type FormEvent } from 'react';

export default function LegislationWatchForm({ changeKey }: { changeKey: string }) {
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState('');
  const [state, setState] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle');
  const [error, setError] = useState('');

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const value = email.trim().toLowerCase();
    if (!value.includes('@')) {
      setError('Zadejte platný e-mail.');
      setState('error');
      return;
    }
    setState('sending');
    setError('');
    try {
      const response = await fetch('/api/legal-watch/subscribe', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, cache: 'no-store', body: JSON.stringify({ changeKey, email: value, company: '' }),
      });
      const body = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setState('error');
        setError(body.error ?? 'Upozornění nyní nelze aktivovat.');
        return;
      }
      setState('sent');
    } catch {
      setState('error');
      setError('Upozornění nyní nelze aktivovat.');
    }
  };

  if (state === 'sent') {
    return (
      <p className="mt-3 max-w-[65ch] text-base leading-relaxed text-cream" role="status">
        Potvrzovací odkaz jsme poslali na zadaný e-mail. Sledování se aktivuje až po potvrzení.
      </p>
    );
  }

  if (!open) {
    return (
      <button type="button" onClick={() => setOpen(true)} className="link-gold-elegant min-h-11 cursor-pointer text-base">
        Upozornit mě při změně stavu
      </button>
    );
  }

  return (
    <form onSubmit={submit} className="site-content-card mt-4 w-full max-w-xl p-5">
      <p className="text-sm leading-relaxed text-sand">E-mail pošleme pouze při změně legislativního statusu nebo data účinnosti. Nejde o newsletter.</p>
      <label htmlFor={`watch-${changeKey}`} className="site-form-label mt-4">E-mail pro upozornění</label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id={`watch-${changeKey}`}
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="email"
          placeholder="vas@email.cz"
          aria-invalid={state === 'error' || undefined}
          aria-describedby={state === 'error' ? `watch-${changeKey}-error` : undefined}
          className="site-input min-w-0 flex-1"
        />
        <button type="submit" disabled={state === 'sending'} className="site-button-secondary whitespace-nowrap">{state === 'sending' ? 'Odesílám…' : 'Poslat potvrzení'}</button>
      </div>
      {state === 'error' ? <p id={`watch-${changeKey}-error`} role="alert" className="mt-2 text-sm text-red-400">{error}</p> : null}
      <button type="button" onClick={() => { setOpen(false); setState('idle'); setError(''); }} className="mt-1 min-h-11 cursor-pointer text-sm text-sand-dim transition-colors hover:text-cream">Zavřít</button>
    </form>
  );
}
