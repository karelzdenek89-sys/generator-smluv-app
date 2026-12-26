'use client';

import Link from 'next/link';
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import { trackEvent } from '@/lib/analytics';
import { forgetCaseAccess, resolveCaseAccessFromLocation } from '@/lib/cases/client-access';
import { forgetCaseHubAccess } from '@/lib/cases/hub-client-access';
import type { CaseKind, PublicCase } from '@/lib/cases/types';
import { daysUntil, formatCzechDate, getStageDefinition, stagesForKind } from '@/lib/cases/workflow';

type ResolveResponse = {
  case: PublicCase;
  documentPriceLabel: string | null;
  documentsIncluded: boolean;
  sharedDefaults: Record<string, string>;
};

type LoadState = 'idle' | 'loading' | 'ready' | 'unauthorized' | 'error' | 'deleted';

type Message = { tone: 'info' | 'error' | 'success'; text: string };

const KIND_LABEL: Record<CaseKind, string> = {
  work_order: 'Zakázka',
  rental: 'Pronájem',
  vehicle_transfer: 'Vozidlo',
};

const ROLE_LABEL: Record<string, string> = {
  contractor: 'zhotovitel',
  customer: 'objednatel',
  landlord: 'pronajímatel',
  tenant: 'nájemce',
  seller: 'prodávající',
  buyer: 'kupující',
  unknown: 'uživatel případu',
};

const PUBLIC_HUB: Record<CaseKind, string> = {
  work_order: '/zakazka',
  rental: '/pro-pronajimatele',
  vehicle_transfer: '/prodej-vozidla',
};

/** Výpadek sítě vrací jako neúspěch se stavem 0, aby ho obrazovka vždy ukázala. */
async function postJson<T>(path: string, body: Record<string, unknown>): Promise<{ ok: boolean; status: number; data: T & { error?: string } }> {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
    body: JSON.stringify(body),
  }).catch(() => null);
  if (!response) return { ok: false, status: 0, data: { error: 'Spojení se nezdařilo. Zkuste to prosím znovu.' } as T & { error?: string } };
  const data = (await response.json().catch(() => ({}))) as T & { error?: string };
  return { ok: response.ok, status: response.status, data };
}

function formatDateTime(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleString('cs-CZ', { dateStyle: 'medium', timeStyle: 'short' });
}

export default function CaseWorkspace() {
  const searchParams = useSearchParams();
  const caseId = searchParams.get('id')?.trim() ?? '';
  const reminderId = searchParams.get('reminder')?.trim() ?? '';
  const [token, setToken] = useState('');
  const [state, setState] = useState<LoadState>('idle');
  const [data, setData] = useState<ResolveResponse | null>(null);
  const [message, setMessage] = useState<Message | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const trackedReturn = useRef(false);
  const trackedReminder = useRef(false);
  const record = data?.case ?? null;

  useEffect(() => {
    if (!caseId) {
      const timer = window.setTimeout(() => setState('unauthorized'), 0);
      return () => window.clearTimeout(timer);
    }
    const access = resolveCaseAccessFromLocation(new URL(window.location.href), caseId);
    const timer = window.setTimeout(() => {
      setToken(access);
      setState(access ? 'loading' : 'unauthorized');
    }, 0);
    return () => window.clearTimeout(timer);
  }, [caseId]);

  const load = useCallback(async () => {
    if (!caseId || !token) return;
    const response = await postJson<ResolveResponse>('/api/cases/resolve', {
      caseId,
      token,
      returning: !trackedReturn.current,
    });
    if (!response.ok) {
      setState(response.status === 403 || response.status === 404 ? 'unauthorized' : 'error');
      return;
    }
    trackedReturn.current = true;
    setData(response.data);
    setState('ready');
    if (reminderId && !trackedReminder.current) {
      trackedReminder.current = true;
      trackEvent('reminder_clicked', {
        surface: 'case_engine',
        case_kind: response.data.case.kind as never,
        case_stage: response.data.case.stage,
      }, { inheritAttribution: false });
    }
  }, [caseId, token, reminderId]);

  useEffect(() => {
    if (state === 'loading') void load();
  }, [state, load]);

  const applyAction = useCallback(async (action: Record<string, unknown>, successText?: string) => {
    if (!record) return false;
    setBusy(true);
    setMessage(null);
    try {
      const response = await postJson<{ case: PublicCase | null; deleted?: boolean }>('/api/cases/update', { caseId, token, action });
      if (!response.ok) {
        if (response.status === 403) setState('unauthorized');
        else setMessage({ tone: 'error', text: response.data.error ?? 'Změnu se nepodařilo uložit.' });
        return false;
      }
      if (response.data.deleted) {
        forgetCaseAccess(caseId);
        setState('deleted');
        return true;
      }
      if (response.data.case) {
        setData((current) => current ? { ...current, case: response.data.case as PublicCase } : current);
      }
      if (successText) setMessage({ tone: 'success', text: successText });
      return true;
    } catch {
      setMessage({ tone: 'error', text: 'Spojení se nezdařilo. Zkuste to prosím znovu.' });
      return false;
    } finally {
      setBusy(false);
    }
  }, [record, caseId, token]);

  const days = useMemo(() => record ? daysUntil(record.deadline) : null, [record]);

  if (state === 'unauthorized') {
    return (
      <Shell title="Odkaz k případu je neplatný nebo vypršel">
        <p className="site-body">Otevřete případ z bezpečného odkazu v e-mailu, nebo si na stránce Moje případy nechte poslat nový.</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/moje-pripady" className="site-button-primary">Otevřít Moje případy</Link>
          <Link href="/" className="site-button-secondary">Zpět na SmlouvaHned</Link>
        </div>
      </Shell>
    );
  }

  if (state === 'deleted') {
    return (
      <Shell title="Případ byl smazán">
        <p className="site-body">Pracovní stav, úkoly, připomínky a návratové odkazy byly odstraněny. Samostatně zakoupené dokumenty zůstávají dostupné podle podmínek objednávky.</p>
        <Link href="/moje-pripady" className="site-button-secondary mt-8">Zpět na Moje případy</Link>
      </Shell>
    );
  }

  if (state === 'error') {
    return (
      <Shell title="Případ se nepodařilo načíst">
        <p className="site-body">Zkuste stránku obnovit. Pokud problém přetrvává, napište na info@smlouvahned.cz.</p>
        <button type="button" onClick={() => setState('loading')} className="site-button-primary mt-8">Zkusit znovu</button>
      </Shell>
    );
  }

  if (!record || !data) {
    return <Shell title="Načítáme případ"><div className="h-8 w-8 animate-spin rounded-full border-2 border-gold border-t-transparent motion-reduce:animate-none" role="img" aria-label="Načítání" /></Shell>;
  }

  if (record.kind === 'work_order') {
    return (
      <Shell title="Tato zakázka používá rozšířené pracovní prostředí">
        <p className="site-body">Moje zakázka obsahuje navazující dokumenty a vlastní workflow. Otevřete ji v původním pracovním prostředí.</p>
        <a href={`/moje-zakazka?id=${encodeURIComponent(caseId)}#access=${encodeURIComponent(token)}`} className="site-button-primary mt-8">Otevřít Moje zakázka</a>
      </Shell>
    );
  }

  const stage = getStageDefinition(record.kind, record.stage);
  const stages = stagesForKind(record.kind);
  const nextTask = record.tasks.find((task) => !task.done);

  const events = record ? [...record.events].reverse().slice(0, 30) : [];

  const saveDeadline = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const deadline = String(new FormData(event.currentTarget).get('deadline') ?? '').trim();
    await applyAction({ type: 'set_deadline', deadline: deadline || null }, 'Důležitý termín uložen.');
  };

  const saveNote = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!note.trim()) return;
    if (await applyAction({ type: 'add_note', note }, 'Poznámka uložena.')) setNote('');
  };

  const exportCase = async () => {
    setBusy(true);
    try {
      const response = await fetch('/api/cases/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        body: JSON.stringify({ caseId, token }),
      });
      if (!response.ok) {
        setMessage({ tone: 'error', text: 'Export se nepodařilo připravit.' });
        return;
      }
      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `smlouvahned-pripad-${caseId}.json`;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch {
      setMessage({ tone: 'error', text: 'Export se nepodařilo připravit.' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="site-page">
      <div className="site-frame py-12 sm:py-16">
        <nav className="mb-8 text-sm text-sand-dim" aria-label="Drobečková navigace">
          <Link href="/moje-pripady" className="transition-colors hover:text-gold-light">Moje případy</Link>
          <span className="mx-2" aria-hidden="true">/</span>
          <span>{KIND_LABEL[record.kind]}</span>
        </nav>

        <header>
          <h1 className="site-heading-lg [overflow-wrap:anywhere]">{record.title}</h1>
          <dl className="mt-8 grid grid-cols-2 gap-x-6 border-y border-[var(--line)] sm:gap-x-10 lg:grid-cols-4">
            <Fact label="Stav" value={stage?.label ?? 'Aktivní'} />
            <Fact label="Důležitý termín" value={record.deadline ? `${formatCzechDate(record.deadline)}${days !== null ? days > 0 ? `, za ${days} dní` : days === 0 ? ', dnes' : `, před ${Math.abs(days)} dny` : ''}` : 'Nenastaven'} />
            <Fact label="Další krok" value={nextTask?.label ?? stage?.nextSteps[0] ?? 'Případ je uzavřený'} />
            <Fact label="Vaše role" value={ROLE_LABEL[record.ownerRole] ?? ROLE_LABEL.unknown} />
          </dl>
        </header>

        {message ? <Status message={message} /> : null}

        <div className="mt-12 grid gap-x-16 gap-y-16 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div className="min-w-0 space-y-16">
            <section aria-labelledby="progress-title">
              <h2 id="progress-title" className="text-xl">Průběh případu</h2>
              <ol className="mt-4 flex flex-wrap gap-2" aria-label="Fáze případu">
                {stages.map((item, index) => {
                  const definition = getStageDefinition(record.kind, item);
                  const active = item === record.stage;
                  const done = index < stages.indexOf(record.stage);
                  return (
                    <li key={item}>
                      <button
                        type="button"
                        disabled={busy || active}
                        onClick={() => void applyAction({ type: 'set_stage', stage: item }, `Fáze změněna: ${definition?.label ?? item}.`)}
                        aria-current={active ? 'step' : undefined}
                        className={`inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 text-sm transition-colors ${active ? 'border-gold font-medium text-cream' : 'border-[var(--line)] text-sand hover:border-[var(--line-strong)] hover:text-gold-light disabled:cursor-not-allowed disabled:opacity-60'}`}
                      >
                        <StageMarker state={active ? 'active' : done ? 'done' : 'next'} />
                        {definition?.short ?? item}
                      </button>
                    </li>
                  );
                })}
              </ol>
              <p className="site-body mt-5">{stage?.description}</p>
              <h3 className="mt-6 text-base">Co dál</h3>
              <ul className="mt-2 list-disc space-y-2 pl-5 text-base leading-relaxed text-sand marker:text-gold">
                {stage?.nextSteps.map((step) => <li key={step}>{step}</li>)}
              </ul>
              {stage?.escalation ? <p className="mt-5 border-l-2 border-gold pl-4 text-base leading-relaxed text-cream">{stage.escalation}</p> : null}
            </section>

            <section aria-labelledby="tasks-title">
              <h2 id="tasks-title" className="text-xl">Praktické kroky</h2>
              <ul className="rows mt-4">
                {record.tasks.map((task) => (
                  <li key={task.key} className="pb-4 pt-2">
                    <label className="flex min-h-11 cursor-pointer items-start gap-3 pb-1 pt-2.5">
                      <input type="checkbox" checked={task.done} disabled={busy} onChange={(event) => void applyAction({ type: 'toggle_task', taskKey: task.key, done: event.target.checked })} className="mt-0.5 h-5 w-5 shrink-0 accent-gold" />
                      <span className={`min-w-0 text-base ${task.done ? 'text-sand-dim' : 'text-cream'}`}>{task.label}{task.done ? ', hotovo' : ''}</span>
                    </label>
                    {task.href ? (
                      <div className="pb-2 pl-8">
                        <Link href={task.href} className={task.key === nextTask?.key ? 'site-button-primary' : 'link-gold-elegant inline-flex min-h-11 items-center text-sm'}>Otevřít související krok</Link>
                      </div>
                    ) : null}
                  </li>
                ))}
              </ul>
            </section>

            <section aria-labelledby="history-title">
              <h2 id="history-title" className="text-xl">Historie a poznámky</h2>
              <form onSubmit={saveNote} className="mt-4">
                <label className="site-form-label" htmlFor="case-note">Poznámka</label>
                <div className="flex flex-col gap-3 sm:flex-row">
                  <input id="case-note" value={note} onChange={(event) => setNote(event.target.value)} maxLength={500} className="site-input min-w-0 flex-1" />
                  <button type="submit" disabled={busy || !note.trim()} className="site-button-secondary shrink-0">Uložit poznámku</button>
                </div>
              </form>
              <EventRows events={events.slice(0, 5)} />
              {events.length > 5 ? (
                <details className="fold">
                  <summary><span className="fold__title">Starší záznamy</span></summary>
                  <div className="fold__body"><EventRows events={events.slice(5)} /></div>
                </details>
              ) : null}
            </section>
          </div>

          <aside className="min-w-0 space-y-12">
            <section aria-labelledby="deadline-title">
              <h2 id="deadline-title" className="text-xl">Termín a připomínky</h2>
              <form onSubmit={saveDeadline} className="mt-4">
                <label htmlFor="case-deadline" className="site-form-label">Nejbližší důležitý termín</label>
                <input id="case-deadline" name="deadline" type="date" defaultValue={record.deadline ?? ''} className="site-input" />
                <button type="submit" disabled={busy} className="site-button-secondary mt-3 w-full">Uložit termín</button>
              </form>
              <label className="mt-6 flex min-h-11 cursor-pointer items-start gap-3">
                <input type="checkbox" checked={record.remindersEnabled} disabled={busy || !record.deadline || record.stage === 'closed'} onChange={(event) => void applyAction({ type: 'set_reminders', enabled: event.target.checked }, event.target.checked ? 'Připomínky zapnuty.' : 'Připomínky vypnuty.')} className="mt-0.5 h-5 w-5 shrink-0 accent-gold" />
                <span>
                  <span className="block text-base font-medium text-cream">E-mailové připomínky</span>
                  <span className="mt-1 block text-sm leading-relaxed text-sand-dim">Funkční upozornění před nastaveným termínem, nikoli newsletter.</span>
                </span>
              </label>
            </section>

            <section aria-labelledby="related-title">
              <h2 id="related-title" className="text-xl">Související informace</h2>
              <p className="mt-2 text-sm leading-relaxed text-sand">Veřejný rozcestník zůstává oddělený od soukromých dat případu.</p>
              <Link href={PUBLIC_HUB[record.kind]} className="link-gold-elegant mt-1 inline-flex min-h-11 items-center">Otevřít rozcestník</Link>
            </section>

            <section aria-labelledby="data-title">
              <h2 id="data-title" className="text-xl">Vaše data</h2>
              <p className="mt-2 text-sm leading-relaxed text-sand">Ukládáme pracovní stav a minimum údajů nutných pro pokračování. Obsah původní smlouvy sem automaticky nekopírujeme.</p>
              <div className="rows mt-4">
                <button type="button" disabled={busy} onClick={() => void exportCase()} className={dataAction}>Exportovat případ</button>
                <button type="button" disabled={busy} onClick={async () => {
                  if (!window.confirm('Zneplatnit všechny odkazy ke všem vašim případům včetně přehledu Moje případy? Přístup se uzavře. Nový odkaz si vyžádáte e-mailem.')) return;
                  if (await applyAction({ type: 'revoke_links' }, 'Odkazy byly zneplatněny.')) {
                    forgetCaseAccess(caseId);
                    forgetCaseHubAccess();
                    setState('unauthorized');
                  }
                }} className={dataAction}>Zneplatnit všechny moje odkazy</button>
                <button type="button" disabled={busy} onClick={() => {
                  if (window.confirm('Opravdu chcete tento případ smazat? Tuto akci nelze vrátit.')) void applyAction({ type: 'delete' });
                }} className={`${dataAction} !text-red-400`}>Smazat případ</button>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}

const dataAction = 'flex min-h-11 w-full cursor-pointer items-center py-2.5 text-left text-base text-gold-light transition-colors hover:text-cream disabled:cursor-not-allowed disabled:opacity-60';

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="py-4">
      <dt className="text-sm text-sand-dim">{label}</dt>
      <dd className="mt-1 text-base font-medium tabular-nums text-cream">{value}</dd>
    </div>
  );
}

/** Stav fáze nese tvar: plný čtverec = hotovo, plný kruh = aktuální, prázdný kruh = další. */
function StageMarker({ state }: { state: 'done' | 'active' | 'next' }) {
  const shape = state === 'done' ? 'rounded-[2px] bg-gold' : state === 'active' ? 'rounded-full bg-gold' : 'rounded-full border border-sand-dim';
  return <span aria-hidden="true" className={`h-2 w-2 shrink-0 ${shape}`} />;
}

function EventRows({ events }: { events: PublicCase['events'] }) {
  return (
    <ol className="rows mt-6 text-sm">
      {events.map((event) => (
        <li key={event.id} className="flex flex-col gap-x-6 gap-y-1 py-3 sm:flex-row">
          <time dateTime={event.at} className="w-40 shrink-0 tabular-nums text-sand-dim">{formatDateTime(event.at)}</time>
          <span className={`min-w-0 [overflow-wrap:anywhere] ${event.type === 'note' ? 'text-cream' : 'text-sand'}`}>{event.label}</span>
        </li>
      ))}
    </ol>
  );
}

function Status({ message }: { message: Message }) {
  return (
    <div role="status" className={`lg-panel sticky top-[4.5rem] z-20 mt-6 rounded-lg px-4 py-3 text-base lg:top-4 ${message.tone === 'error' ? 'text-red-400' : 'text-cream'}`}>
      {message.text}
    </div>
  );
}

function Shell({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <main className="site-page">
      <div className="site-frame py-16 sm:py-24">
        <div className="max-w-xl">
          <h1 className="site-heading-lg">{title}</h1>
          <div className="mt-4">{children}</div>
        </div>
      </div>
    </main>
  );
}
