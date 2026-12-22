'use client';

import { useState, type FormEvent } from 'react';

type State = 'idle' | 'sending' | 'sent' | 'error';

export default function RequestCaseLinkForm() {
  const [email, setEmail] = useState('');
  const [company, setCompany] = useState('');
  const [state, setState] = useState<State>('idle');
  const [error, setError] = useState('');

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setState('sending');
    setError('');
    try {
      const response = await fetch('/api/cases/request-link', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, company }),
      });
      const body = (await response.json().catch(() => ({}))) as { error?: string };
      if (!response.ok) {
        setError(body.error ?? 'Odkaz se nepodařilo odeslat. Zkuste to prosím znovu.');
        setState('error');
        return;
      }
      setState('sent');
    } catch {
      setError('Spojení se nezdařilo. Zkuste to prosím znovu.');
      setState('error');
    }
  };

  if (state === 'sent') {
    return (
      <div role="status" className="site-content-card mt-8 p-5 text-base leading-relaxed text-cream sm:p-6">
        Pokud k tomuto e-mailu vedeme zakázky, během chvíle přijde zpráva s odkazy. Zkontrolujte i složku s nevyžádanou poštou.
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="site-content-card mt-8 space-y-5 p-5 sm:p-8" noValidate>
      <div>
        <label htmlFor="case-email" className="site-form-label">E-mail z objednávky</label>
        <input
          id="case-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="site-input"
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'case-email-error' : undefined}
        />
        {error ? <p id="case-email-error" role="alert" className="mt-2 text-sm leading-relaxed text-red-400">{error}</p> : null}
      </div>
      <div className="hidden" aria-hidden="true">
        <label htmlFor="case-company">Společnost</label>
        <input id="case-company" tabIndex={-1} autoComplete="off" value={company} onChange={(event) => setCompany(event.target.value)} />
      </div>
      <button type="submit" disabled={state === 'sending' || !email.trim()} className="site-button-primary w-full">
        {state === 'sending' ? 'Odesílám…' : 'Poslat odkaz'}
      </button>
    </form>
  );
}
