'use client';

import Link from 'next/link';
import { useState } from 'react';

type State = 'idle' | 'sending' | 'sent' | 'error';

export default function NewsletterSignup() {
  const [state, setState] = useState<State>('idle');
  const [email, setEmail] = useState('');
  const [consent, setConsent] = useState(false);
  const [company, setCompany] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) return;
    setState('sending');
    setErrorMessage(null);
    try {
      const res = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, consent: true, company, source: 'footer' }),
      });
      if (res.ok) {
        setState('sent');
        return;
      }
      const data = (await res.json().catch(() => null)) as { error?: string } | null;
      setErrorMessage(
        typeof data?.error === 'string'
          ? data.error
          : 'Přihlášení se nezdařilo. Zkuste to znovu nebo napište na info@smlouvahned.cz.',
      );
      setState('error');
    } catch {
      setErrorMessage('Přihlášení se nezdařilo. Zkuste to znovu nebo napište na info@smlouvahned.cz.');
      setState('error');
    }
  };

  if (state === 'sent') {
    return (
      <div role="status">
        <p className="text-sm font-medium text-cream">Zkontrolujte prosím svůj e-mail.</p>
        <p className="mt-2 text-sm leading-relaxed text-sand-dim">
          Odběr začne až po kliknutí na potvrzovací odkaz. Pokud už odběr máte aktivní, není potřeba nic dalšího dělat.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="max-w-sm">
      <p className="text-sm font-medium text-cream">Tipy k dokumentům</p>
      <p className="mt-2 text-sm leading-relaxed text-sand-dim">
        Praktické rady k nájemním a kupním smlouvám a novinky o službě — bez spamu.
      </p>
      <label className="site-form-label mt-4" htmlFor="newsletter-email">
        E-mail
      </label>
      <input
        id="newsletter-email"
        type="email"
        required
        autoComplete="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        aria-invalid={state === 'error' ? true : undefined}
        aria-describedby={state === 'error' ? 'newsletter-error' : undefined}
        className="site-input"
      />
      <input
        type="text"
        name="company"
        value={company}
        onChange={(e) => setCompany(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden
      />
      <label className="mt-2 flex min-h-11 cursor-pointer items-start gap-3 py-2 text-sm leading-relaxed text-sand-dim">
        <input
          type="checkbox"
          checked={consent}
          onChange={(e) => setConsent(e.target.checked)}
          required
          className="mt-0.5 h-5 w-5 shrink-0 accent-gold"
        />
        <span>
          Souhlasím se zasíláním e-mailů s tipy a novinkami. Podrobnosti v{' '}
          <Link href="/gdpr" className="text-sand underline underline-offset-2 hover:text-gold-light">
            zásadách ochrany údajů
          </Link>
          . Souhlas mohu kdykoli odvolat.
        </span>
      </label>
      {state === 'error' && errorMessage && (
        <p id="newsletter-error" role="alert" className="mt-2 text-sm text-red-400">
          {errorMessage}
        </p>
      )}
      <button
        type="submit"
        disabled={state === 'sending' || !consent}
        className="site-button-secondary mt-3 w-full"
      >
        {state === 'sending' ? 'Odesílám…' : 'Přihlásit se k tipům'}
      </button>
    </form>
  );
}
