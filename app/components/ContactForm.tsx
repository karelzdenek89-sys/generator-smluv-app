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
      <div className="rounded-3xl border border-emerald-400/25 bg-emerald-400/[0.07] p-8 text-center shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
        <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-emerald-400/30 bg-emerald-400/10 text-xl text-emerald-300">✓</div>
        <div className="text-base font-semibold text-[#f4ecd6]">Zpráva odeslána</div>
        <p className="mt-2 text-sm text-slate-300">Odpovíme zpravidla do 2 pracovních dnů na <span className="text-white">{form.email}</span>.</p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-4 rounded-3xl border border-white/[0.1] lg-card p-6 sm:p-7">
      <h2 className="mb-5 font-serif text-xl font-semibold tracking-tight text-[#f4ecd6]">Napište nám</h2>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">Jméno *</label>
          <input
            required
            value={form.name}
            onChange={set('name')}
            placeholder="Jan Novák"
            className="lg-field w-full rounded-xl border px-4 py-3 text-sm text-white transition placeholder:text-slate-400 focus:border-[#e8d092]/60 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">E-mail *</label>
          <input
            required
            type="email"
            value={form.email}
            onChange={set('email')}
            placeholder="vas@email.cz"
            className="lg-field w-full rounded-xl border px-4 py-3 text-sm text-white transition placeholder:text-slate-400 focus:border-[#e8d092]/60 focus:outline-none"
          />
        </div>
      </div>

      <div>
        <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">Předmět</label>
        <select
          value={form.subject}
          onChange={set('subject')}
          className="lg-field w-full rounded-xl border px-4 py-3 text-sm text-white transition focus:border-[#e8d092]/60 focus:outline-none [&>option]:bg-[#0b1120]"
        >
          <option value="">Vyberte téma…</option>
          <option>Objednávka a platba</option>
          <option>Reklamace dokumentu</option>
          <option>Technický problém</option>
          <option>Jiný dotaz</option>
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-[11px] font-semibold uppercase tracking-[0.16em] text-slate-400">Zpráva *</label>
        <textarea
          required
          rows={5}
          value={form.message}
          onChange={set('message')}
          placeholder="Popište svůj dotaz nebo problém…"
          className="lg-field w-full resize-none rounded-xl border px-4 py-3 text-sm text-white transition placeholder:text-slate-400 focus:border-[#e8d092]/60 focus:outline-none"
        />
      </div>

      {state === 'error' && (
        <p className="rounded-xl border border-rose-400/20 bg-rose-500/[0.07] px-4 py-3 text-xs text-rose-200">
          Odeslání se nezdařilo. Zkuste to prosím znovu nebo napište přímo na info@smlouvahned.cz.
        </p>
      )}

      <button
        type="submit"
        disabled={state === 'sending'}
        className="site-button-primary w-full justify-center disabled:cursor-not-allowed disabled:opacity-50"
      >
        {state === 'sending' ? 'Odesílám…' : 'Odeslat zprávu →'}
      </button>

      <p className="text-center text-[11px] text-slate-400">
        Odpovídáme zpravidla do 2 pracovních dnů · Po–Pá
      </p>
    </form>
  );
}
