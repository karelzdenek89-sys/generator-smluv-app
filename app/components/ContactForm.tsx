'use client';

import { useState } from 'react';

type State = 'idle' | 'sending' | 'sent' | 'error';

export default function ContactForm() {
  const [state, setState] = useState<State>('idle');
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setForm(prev => ({ ...prev, [k]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setState('sending');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      setState(res.ok ? 'sent' : 'error');
    } catch {
      setState('error');
    }
  };

  if (state === 'sent') {
    return (
      <div className="site-content-card self-start p-6 sm:p-8" role="status">
        <h2 className="text-xl">Zpráva odeslána</h2>
        <p className="mt-2 text-base leading-relaxed text-sand">Odpovíme zpravidla do 2 pracovních dnů na <span className="[overflow-wrap:anywhere] text-cream">{form.email}</span>.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="site-content-card min-w-0 space-y-5 p-5 sm:p-8">
      <h2 className="text-xl">Napište nám</h2>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="contact-name" className="site-form-label">Jméno *</label>
          <input
            id="contact-name"
            required
            autoComplete="name"
            value={form.name}
            onChange={set('name')}
            placeholder="Jan Novák"
            className="site-input"
          />
        </div>
        <div>
          <label htmlFor="contact-email" className="site-form-label">E-mail *</label>
          <input
            id="contact-email"
            required
            type="email"
            autoComplete="email"
            value={form.email}
            onChange={set('email')}
            placeholder="vas@email.cz"
            className="site-input"
          />
        </div>
      </div>

      <div>
        <label htmlFor="contact-subject" className="site-form-label">Předmět</label>
        <select id="contact-subject" value={form.subject} onChange={set('subject')} className="site-input min-h-12">
          <option value="">Vyberte téma…</option>
          <option>Objednávka a platba</option>
          <option>Reklamace dokumentu</option>
          <option>Technický problém</option>
          <option>Jiný dotaz</option>
        </select>
      </div>

      <div>
        <label htmlFor="contact-message" className="site-form-label">Zpráva *</label>
        <textarea
          id="contact-message"
          required
          rows={6}
          value={form.message}
          onChange={set('message')}
          placeholder="Popište svůj dotaz nebo problém…"
          className="site-textarea"
        />
      </div>

      {state === 'error' && (
        <p role="alert" className="text-base leading-relaxed text-red-400">
          Odeslání se nezdařilo. Zkuste to prosím znovu nebo napište přímo na info@smlouvahned.cz.
        </p>
      )}

      <button type="submit" disabled={state === 'sending'} className="site-button-primary w-full sm:w-auto">
        {state === 'sending' ? 'Odesílám…' : 'Odeslat zprávu'}
      </button>
    </form>
  );
}
