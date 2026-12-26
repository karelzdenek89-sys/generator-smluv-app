'use client';

import Link from 'next/link';
import { CASE_CONSENT_WORDING_V1 } from '@/lib/cases/consent';
import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react';
import { useSearchParams } from 'next/navigation';
import { trackEvent } from '@/lib/analytics';
import { createCheckoutAuthorization } from '@/lib/checkout-authorization';
import { SELLER_IDENTIFICATION } from '@/lib/legal/seller';
import { forgetCaseAccess, resolveCaseAccessFromLocation } from '@/lib/cases/client-access';
import { forgetCaseHubAccess } from '@/lib/cases/hub-client-access';
import {
  CASE_DOCUMENT_DEFINITIONS,
  CASE_DOCUMENT_LIST,
  isCaseFieldRequired,
  type CaseDocumentDefinition,
} from '@/lib/cases/documents';
import type { CaseDocumentKind, CaseStage, PublicCase } from '@/lib/cases/types';
import {
  WORK_ORDER_STAGE_DEFINITIONS,
  WORK_ORDER_STAGE_LIST,
  daysUntil,
  formatCzechDate,
  getOpenTasksForStage,
  getRecommendedDocuments,
  stageIndex,
} from '@/lib/cases/workflow';

type ResolveResponse = {
  case: PublicCase;
  documentPriceLabel: string;
  documentsIncluded: boolean;
  sharedDefaults: Record<string, string>;
};

type LoadState = 'idle' | 'loading' | 'ready' | 'unauthorized' | 'error' | 'deleted';

const PRICE_MODE_LABEL: Record<PublicCase['priceMode'], string> = {
  after_completion: 'platba po dokončení',
  with_deposit: 'záloha + doplatek',
  milestones: 'platby po etapách',
  unknown: 'podle smlouvy',
};

const ROLE_LABEL: Record<PublicCase['ownerRole'], string> = {
  contractor: 'zhotovitel',
  customer: 'objednatel',
  unknown: 'strana smlouvy',
};

/** Výpadek sítě vrací jako neúspěch se stavem 0, aby ho obrazovka vždy ukázala. */
async function postJson<T>(path: string, body: Record<string, unknown>): Promise<{ ok: boolean; status: number; data: T & { error?: string; field?: string } }> {
  const response = await fetch(path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    cache: 'no-store',
    body: JSON.stringify(body),
  }).catch(() => null);
  if (!response) return { ok: false, status: 0, data: { error: 'Spojení se nezdařilo. Zkuste to prosím znovu.' } as T & { error?: string; field?: string } };
  const data = (await response.json().catch(() => ({}))) as T & { error?: string; field?: string };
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
  const paidDocumentId = searchParams.get('paid') === '1' ? searchParams.get('doc')?.trim() ?? '' : '';
  const returnedSessionId = searchParams.get('session_id')?.trim() ?? '';
  const cancelled = searchParams.get('cancelled') === '1';
  const reminderId = searchParams.get('reminder')?.trim() ?? '';

  const [token, setToken] = useState('');
  const [state, setState] = useState<LoadState>('idle');
  const [data, setData] = useState<ResolveResponse | null>(null);
  const [message, setMessage] = useState<{ tone: 'info' | 'error' | 'success'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const [openDocument, setOpenDocument] = useState<CaseDocumentKind | null>(null);
  const trackedReturn = useRef(false);

  const record = data?.case ?? null;

  useEffect(() => {
    if (!caseId) {
      const timer = window.setTimeout(() => setState('unauthorized'), 0);
      return () => window.clearTimeout(timer);
    }
    const resolved = resolveCaseAccessFromLocation(new URL(window.location.href), caseId);
    const timer = window.setTimeout(() => {
      setToken(resolved);
      setState(resolved ? 'loading' : 'unauthorized');
    }, 0);
    return () => window.clearTimeout(timer);
  }, [caseId]);

  const load = useCallback(async () => {
    if (!caseId || !token) return;
    const returning = !trackedReturn.current && (Boolean(reminderId) || !sessionStorage.getItem(`sh_case_created:${caseId}`));
    const response = await postJson<ResolveResponse>('/api/cases/resolve', { caseId, token, returning });
    if (!response.ok) {
      setState(response.status === 403 || response.status === 404 ? 'unauthorized' : 'error');
      return;
    }
    trackedReturn.current = true;
    if (reminderId && !sessionStorage.getItem(`sh_case_reminder_click:${reminderId}`)) {
      trackEvent('reminder_clicked', { case_kind: 'work_order', case_stage: response.data.case.stage, surface: 'case_page' });
      try { sessionStorage.setItem(`sh_case_reminder_click:${reminderId}`, '1'); } catch { /* ignore */ }
    }
    setData(response.data);
    setState('ready');
  }, [caseId, token, reminderId]);

  useEffect(() => {
    if (state !== 'loading') return;
    void load();
  }, [state, load]);

  // Návrat z platební brány: dokud webhook nedorazí, ověř stav u Stripe.
  // Effect závisí jen na primitivech (id, token, stav dokumentu), aby ho
  // každá odpověď „pending“ neresetovala — jinak by se pokusy nepočítaly
  // a dvousekundový rozestup by se neuplatnil.
  const paidDocumentStatus = record?.documents.find((item) => item.id === paidDocumentId)?.status ?? null;
  useEffect(() => {
    if (!paidDocumentId || !token || paidDocumentStatus !== 'pending_payment') return;
    let attempts = 0;
    let cancelledPoll = false;
    let timer: number | undefined;
    const poll = async () => {
      if (cancelledPoll) return;
      attempts += 1;
      const response = await postJson<{ case: PublicCase; status: 'ready' | 'pending' }>('/api/cases/documents/sync', {
        caseId,
        token,
        documentId: paidDocumentId,
        ...(returnedSessionId ? { sessionId: returnedSessionId } : {}),
      });
      if (cancelledPoll) return;
      if (response.ok && response.data.case) {
        if (response.data.status === 'ready') {
          setData((current) => (current ? { ...current, case: response.data.case } : current));
          setMessage({ tone: 'success', text: 'Platba přijata. Dokument je připravený ke stažení.' });
          return;
        }
      }
      if (attempts < 8) timer = window.setTimeout(poll, 2000);
      else setMessage({ tone: 'info', text: 'Platbu ještě ověřujeme. Pokud dokument nebude do několika minut připravený, obnovte stránku.' });
    };
    void poll();
    return () => {
      cancelledPoll = true;
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, [paidDocumentId, paidDocumentStatus, token, caseId, returnedSessionId]);

  useEffect(() => {
    if (cancelled) setMessage({ tone: 'info', text: 'Platba nebyla dokončena. Dokument zůstal uložený — můžete ji dokončit kdykoli.' });
  }, [cancelled]);

  const applyAction = useCallback(
    async (action: Record<string, unknown>, successText?: string) => {
      if (!record) return false;
      setBusy(true);
      setMessage(null);
      try {
        const response = await postJson<{ case: PublicCase | null; deleted?: boolean }>('/api/cases/update', { caseId, token, action });
        if (!response.ok) {
          setMessage({ tone: 'error', text: response.data.error ?? 'Změnu se nepodařilo uložit.' });
          return false;
        }
        if (response.data.deleted) {
          forgetCaseAccess(caseId);
          setState('deleted');
          return true;
        }
        if (response.data.case) setData((current) => (current ? { ...current, case: response.data.case as PublicCase } : current));
        if (successText) setMessage({ tone: 'success', text: successText });
        return true;
      } catch {
        setMessage({ tone: 'error', text: 'Spojení se nezdařilo. Zkuste to prosím znovu.' });
        return false;
      } finally {
        setBusy(false);
      }
    },
    [record, caseId, token],
  );

  const days = useMemo(() => (record ? daysUntil(record.deadline) : null), [record]);

  if (state === 'unauthorized') {
    return (
      <Shell title="Odkaz k zakázce je neplatný nebo vypršel">
        <p className="site-body">
          Otevřete zakázku odkazem z e-mailu, nebo si nechte poslat nový návratový odkaz. Odkazy platí 30 dní a lze je v zakázce zneplatnit.
        </p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row">
          <Link href="/moje-zakazka/obnovit" className="site-button-primary">Poslat návratový odkaz</Link>
          <Link href="/zakazka" className="site-button-secondary">Jak zakázka funguje</Link>
        </div>
      </Shell>
    );
  }
  if (state === 'deleted') {
    return (
      <Shell title="Zakázka byla smazána">
        <p className="site-body">Údaje zakázky, připomínky i návratové odkazy byly odstraněny. Zaplacené dokumenty zůstávají dostupné podle podmínek objednávky.</p>
        <Link href="/zakazka" className="site-button-secondary mt-8">Zpět na Řeším zakázku</Link>
      </Shell>
    );
  }
  if (state === 'error') {
    return (
      <Shell title="Zakázku se nepodařilo načíst">
        <p className="site-body">Zkuste stránku obnovit. Pokud problém přetrvává, napište na info@smlouvahned.cz.</p>
        <button type="button" onClick={() => setState('loading')} className="site-button-primary mt-8">Zkusit znovu</button>
      </Shell>
    );
  }
  if (!record || !data) {
    return (
      <Shell title="Načítáme zakázku">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-gold border-t-transparent motion-reduce:animate-none" role="img" aria-label="Načítání" />
      </Shell>
    );
  }

  const stage = WORK_ORDER_STAGE_DEFINITIONS[record.stage];
  const openTasks = getOpenTasksForStage(record);
  const recommended = getRecommendedDocuments(record.stage);

  const readyToPrepare = openDocument ? null : recommended[0] ?? null;
  const events = [...record.events].reverse().slice(0, 30);
  const openFollowup = (kind: CaseDocumentKind) => {
    setOpenDocument(kind);
    trackEvent('followup_document_viewed', { case_kind: 'work_order', case_stage: record.stage, document_kind: kind, surface: 'case_page' });
  };

  return (
    <main className="site-page">
      <div className="site-frame py-12 sm:py-16">
        <nav className="mb-8 text-sm text-sand-dim" aria-label="Drobečková navigace">
          <Link href="/zakazka" className="transition-colors hover:text-gold-light">Řeším zakázku</Link>
          <span className="mx-2" aria-hidden="true">/</span>
          <span>Moje zakázka</span>
        </nav>

        <header>
          <TitleEditor title={record.title} busy={busy} onSave={(title) => applyAction({ type: 'set_title', title }, 'Název uložen.')} />
          <dl className="mt-8 grid grid-cols-2 gap-x-6 border-y border-[var(--line)] sm:gap-x-10 lg:grid-cols-4">
            <Fact label="Fáze">{stage.label}</Fact>
            <Fact label="Termín dokončení">
              {formatCzechDate(record.deadline)}
              {days !== null ? <span className="block text-sm font-normal text-sand-dim">{days > 0 ? `za ${days} dní` : days === 0 ? 'dnes' : `před ${Math.abs(days)} dny`}</span> : null}
            </Fact>
            <Fact label="Cena a režim">
              {record.priceAmountCzk ? `${record.priceAmountCzk.toLocaleString('cs-CZ', { minimumFractionDigits: 0, maximumFractionDigits: 2 })} Kč` : '—'}
              <span className="block text-sm font-normal text-sand-dim">{PRICE_MODE_LABEL[record.priceMode]}</span>
            </Fact>
            <Fact label="Vaše role">{ROLE_LABEL[record.ownerRole]}</Fact>
          </dl>
        </header>

        {message ? (
          <div
            role="status"
            className={`lg-panel sticky top-[4.5rem] z-20 mt-6 rounded-lg px-4 py-3 text-base lg:top-4 ${message.tone === 'error' ? 'text-red-400' : 'text-cream'}`}
          >
            {message.text}
          </div>
        ) : null}

        <div className="mt-12 grid gap-x-16 gap-y-16 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
          <div className="min-w-0 space-y-16">
            <section aria-labelledby="stage-title">
              <h2 id="stage-title" className="text-xl">Průběh zakázky</h2>
              <ol className="mt-4 flex flex-wrap gap-2" aria-label="Fáze zakázky">
                {WORK_ORDER_STAGE_LIST.map((item) => {
                  const active = item.key === record.stage;
                  const done = stageIndex(item.key) < stageIndex(record.stage);
                  return (
                    <li key={item.key}>
                      <button
                        type="button"
                        disabled={busy || active}
                        onClick={() => applyAction({ type: 'set_stage', stage: item.key }, `Fáze změněna: ${item.label}.`)}
                        aria-current={active ? 'step' : undefined}
                        className={`inline-flex min-h-11 items-center gap-2 rounded-lg border px-3 text-sm transition-colors ${active ? 'border-gold font-medium text-cream' : 'border-[var(--line)] text-sand hover:border-[var(--line-strong)] hover:text-gold-light disabled:cursor-not-allowed disabled:opacity-60'}`}
                      >
                        <StageMarker state={active ? 'active' : done ? 'done' : 'next'} />
                        {item.short}
                      </button>
                    </li>
                  );
                })}
              </ol>
              <p className="site-body mt-5">{stage.description}</p>
              <h3 className="mt-6 text-base">Doporučené další kroky</h3>
              <ul className="mt-2 list-disc space-y-2 pl-5 text-base leading-relaxed text-sand marker:text-gold">
                {stage.nextSteps.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ul>
              {stage.escalation ? (
                <p className="mt-5 border-l-2 border-gold pl-4 text-base leading-relaxed text-cream">{stage.escalation}</p>
              ) : null}
              {readyToPrepare ? (
                <button type="button" onClick={() => openFollowup(readyToPrepare)} className="site-button-primary mt-6 w-full sm:w-auto">
                  Připravit: {CASE_DOCUMENT_DEFINITIONS[readyToPrepare].shortTitle}
                </button>
              ) : null}
            </section>

            <section aria-labelledby="tasks-title">
              <h2 id="tasks-title" className="text-xl">Úkoly</h2>
              <ul className="rows mt-4">
                {record.tasks.map((task) => {
                  const relevant = openTasks.some((item) => item.key === task.key) || task.done;
                  return (
                    <li key={task.key} className="pb-4 pt-2">
                      <label className="flex min-h-11 cursor-pointer items-start gap-3 pb-1 pt-2.5">
                        <input
                          type="checkbox"
                          checked={task.done}
                          disabled={busy}
                          onChange={(event) => applyAction({ type: 'toggle_task', taskKey: task.key, done: event.target.checked })}
                          className="mt-0.5 h-5 w-5 shrink-0 accent-gold"
                        />
                        <span className={`min-w-0 text-base ${task.done || !relevant ? 'text-sand-dim' : 'text-cream'}`}>{task.label}</span>
                      </label>
                      <div className="-mt-1 flex flex-wrap items-center gap-x-5 pl-8 text-sm">
                        <span className="text-sand-dim">{WORK_ORDER_STAGE_DEFINITIONS[task.stage].short}{task.done ? ', hotovo' : ''}</span>
                        {task.documentKind ? (
                          <button type="button" onClick={() => setOpenDocument(task.documentKind ?? null)} className="link-gold-elegant min-h-11 text-left">
                            Připravit: {CASE_DOCUMENT_DEFINITIONS[task.documentKind].shortTitle}
                          </button>
                        ) : null}
                        {task.href ? <Link href={task.href} className="link-gold-elegant inline-flex min-h-11 items-center">Návod</Link> : null}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </section>

            <section aria-labelledby="documents-title">
              <h2 id="documents-title" className="text-xl">Dokumenty zakázky</h2>
              <p className="mt-1 text-sm text-sand-dim">
                {data.documentsIncluded ? 'Navazující dokumenty jsou v ceně balíčku Zakázka Plus' : `Navazující dokument ${data.documentPriceLabel}`}
              </p>

              <ul className="rows mt-4">
                <li className="py-4">
                  <div className="text-base font-medium text-cream">Smlouva o dílo{record.origin.packageKey === 'work_order' ? ' + přílohy Zakázka Plus' : record.origin.tier === 'complete' ? ' (rozšířená)' : ' (základní)'}</div>
                  <p className="mt-1 text-sm leading-relaxed text-sand">Hotové PDF najdete v e-mailu z objednávky nebo v sekci <Link href="/zakaznicka-zona" className="link-gold-elegant">Moje dokumenty</Link>.</p>
                </li>
                {record.documents.map((document) => (
                  <DocumentRow
                    key={document.id}
                    document={document}
                    busy={busy}
                    justPaid={document.id === paidDocumentId}
                    onDownload={async () => {
                        setBusy(true);
                        try {
                          const response = await fetch('/api/cases/documents/download', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ caseId, token, documentId: document.id }),
                          });
                          if (!response.ok) {
                            const body = (await response.json().catch(() => ({}))) as { error?: string };
                            setMessage({ tone: 'error', text: body.error ?? 'Dokument se nepodařilo stáhnout.' });
                            return;
                          }
                          const blob = await response.blob();
                          const url = URL.createObjectURL(blob);
                          const anchor = window.document.createElement('a');
                          anchor.href = url;
                          anchor.download = `${document.title.replace(/\s+/g, '-').toLowerCase()}.pdf`;
                          anchor.click();
                          URL.revokeObjectURL(url);
                        } catch {
                          setMessage({ tone: 'error', text: 'Spojení se nezdařilo. Zkuste to prosím znovu.' });
                        } finally {
                          setBusy(false);
                        }
                      }}
                    onPay={async (consent) => {
                        setBusy(true);
                        try {
                          const response = await postJson<{ url?: string; ready?: boolean }>('/api/cases/documents/checkout', {
                            caseId,
                            token,
                            documentId: document.id,
                            consent,
                          });
                          if (!response.ok || !response.data.url) {
                            setMessage({ tone: 'error', text: response.data.error ?? 'Platbu se nepodařilo zahájit.' });
                            return;
                          }
                          window.location.href = response.data.url;
                        } finally {
                          setBusy(false);
                        }
                      }}
                  />
                ))}
              </ul>

              <h3 className="mt-10 text-base">Vytvořit navazující dokument</h3>
              <ul className="rows mt-3">
                {CASE_DOCUMENT_LIST.map((definition) => (
                  <li key={definition.kind}>
                    <button
                      type="button"
                      onClick={() => openFollowup(definition.kind)}
                      className="group flex w-full cursor-pointer flex-col py-4 text-left"
                    >
                      <span className="text-base font-medium text-cream transition-colors group-hover:text-gold-light">{definition.title}</span>
                      <span className="mt-1 text-sm leading-relaxed text-sand-dim">{definition.whenToUse}</span>
                      {recommended.includes(definition.kind) ? <span className="mt-1 text-sm text-gold-light">Doporučeno v této fázi</span> : null}
                    </button>
                  </li>
                ))}
              </ul>
            </section>

            {openDocument ? (
              <DocumentForm
                definition={CASE_DOCUMENT_DEFINITIONS[openDocument]}
                defaults={data.sharedDefaults}
                included={data.documentsIncluded}
                priceLabel={data.documentPriceLabel}
                busy={busy}
                onCancel={() => setOpenDocument(null)}
                onSubmit={async (values, consent) => {
                  setBusy(true);
                  setMessage(null);
                  try {
                    trackEvent('followup_document_started', { case_kind: 'work_order', case_stage: record.stage, document_kind: openDocument, surface: 'case_page' });
                    const response = await postJson<{ case?: PublicCase; documentId?: string; ready?: boolean; url?: string }>('/api/cases/documents/create', {
                      caseId,
                      token,
                      kind: openDocument,
                      data: values,
                      consent,
                    });
                    if (response.data.case) setData((current) => (current ? { ...current, case: response.data.case as PublicCase } : current));
                    if (!response.ok) {
                      setMessage({ tone: 'error', text: response.data.error ?? 'Dokument se nepodařilo připravit.' });
                      return;
                    }
                    if (response.data.ready) {
                      setOpenDocument(null);
                      setMessage({ tone: 'success', text: 'Dokument je připravený ke stažení.' });
                      return;
                    }
                    if (response.data.url) {
                      window.location.href = response.data.url;
                    }
                  } finally {
                    setBusy(false);
                  }
                }}
              />
            ) : null}

            <section aria-labelledby="timeline-title">
              <h2 id="timeline-title" className="text-xl">Historie a poznámky</h2>
              <NoteForm busy={busy} onSubmit={(note) => applyAction({ type: 'add_note', note }, 'Poznámka uložena.')} />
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
              <DeadlineForm deadline={record.deadline} busy={busy} onSave={(deadline) => applyAction({ type: 'set_deadline', deadline }, 'Termín uložen.')} />
              <label className="mt-6 flex min-h-11 cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  checked={record.remindersEnabled}
                  disabled={busy || !record.deadline || record.stage === 'closed'}
                  onChange={(event) => applyAction({ type: 'set_reminders', enabled: event.target.checked }, event.target.checked ? 'Připomínky zapnuty.' : 'Připomínky vypnuty.')}
                  className="mt-0.5 h-5 w-5 shrink-0 accent-gold"
                />
                <span>
                  <span className="block text-base font-medium text-cream">E-mailové připomínky termínu</span>
                  <span className="mt-1 block text-sm leading-relaxed text-sand-dim">30, 14 a 7 dní předem a den před termínem, vždy s konkrétním dalším krokem. Kdykoli vypnete.</span>
                </span>
              </label>
              {record.reminders.length > 0 ? (
                <ul className="rows mt-5 text-sm text-sand">
                  {record.reminders.map((reminder) => (
                    <li key={reminder.id} className="flex justify-between gap-4 py-3 tabular-nums">
                      <span>{reminder.offsetDays} {reminder.offsetDays === 1 ? 'den' : 'dní'} předem</span>
                      <span className={reminder.status === 'scheduled' ? 'text-cream' : 'text-sand-dim'}>
                        {reminder.status === 'sent' ? 'odesláno' : reminder.status === 'cancelled' ? 'zrušeno' : formatCzechDate(reminder.dueAt.slice(0, 10))}
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>

            <section aria-labelledby="help-title">
              <h2 id="help-title" className="text-xl">Návody k této fázi</h2>
              <ul className="rows mt-3 text-base">
                <li><Link href="/nastroje/checklist-predani-zakazky" className={guideLink}>Checklist předání zakázky</Link></li>
                <li><Link href="/nastroje/pruvodce-vicepracemi" className={guideLink}>Průvodce vícepracemi</Link></li>
                <li><Link href="/zakazka/remeslnik-nedodrzel-termin" className={guideLink}>Řemeslník nedodržel termín</Link></li>
                <li><Link href="/zakazka/reklamace-dila" className={guideLink}>Reklamace díla a vady</Link></li>
              </ul>
              <p className="mt-4 text-sm leading-relaxed text-sand-dim">
                Potřebujete rozpočet stavby? Samostatná služba <a href="https://www.planstavby.cz/?utm_source=smlouvahned&utm_medium=cross_sell&utm_campaign=case" target="_blank" rel="noopener noreferrer" className="link-gold-elegant">PlanStavby.cz</a>. Údaje ze zakázky se nepřenášejí.
              </p>
            </section>

            <section aria-labelledby="privacy-title">
              <h2 id="privacy-title" className="text-xl">Data a přístup</h2>
              <p className="mt-2 text-sm leading-relaxed text-sand">
                Zakázka je vedena pro <span className="text-cream">{record.ownerEmailMasked}</span>. Neobsahuje obsah smlouvy ani údaje protistrany. Bez aktivity se smaže {formatCzechDate(record.expiresAt.slice(0, 10))}.
              </p>
              <div className="rows mt-4">
                <button
                  type="button"
                  disabled={busy}
                  onClick={async () => {
                    const response = await fetch('/api/cases/export', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ caseId, token }) }).catch(() => null);
                    if (!response?.ok) { setMessage({ tone: 'error', text: response ? 'Export se nezdařil.' : 'Spojení se nezdařilo. Zkuste to prosím znovu.' }); return; }
                    const blob = await response.blob();
                    const url = URL.createObjectURL(blob);
                    const anchor = window.document.createElement('a');
                    anchor.href = url;
                    anchor.download = `zakazka-${caseId.slice(0, 8)}.json`;
                    anchor.click();
                    URL.revokeObjectURL(url);
                  }}
                  className={dataAction}
                >
                  Exportovat údaje (JSON)
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    if (window.confirm('Zneplatnit všechny odkazy ke všem vašim případům včetně přehledu Moje případy? Přístup se uzavře. Nový odkaz si vyžádáte e-mailem.')) {
                      void applyAction({ type: 'revoke_links' }).then((ok) => {
                        if (ok) { forgetCaseAccess(caseId); forgetCaseHubAccess(); setState('unauthorized'); }
                      });
                    }
                  }}
                  className={dataAction}
                >
                  Zneplatnit všechny moje odkazy
                </button>
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    if (window.confirm('Smazat zakázku včetně připomínek a připravených dokumentů? Tuto akci nelze vrátit.')) {
                      void applyAction({ type: 'delete' });
                    }
                  }}
                  className={`${dataAction} !text-red-400`}
                >
                  Smazat zakázku
                </button>
              </div>
            </section>
          </aside>
        </div>
      </div>
    </main>
  );
}

const guideLink = 'flex min-h-11 items-center py-2.5 text-sand transition-colors hover:text-gold-light';
const dataAction = 'flex min-h-11 w-full cursor-pointer items-center py-2.5 text-left text-base text-gold-light transition-colors hover:text-cream disabled:cursor-not-allowed disabled:opacity-60';

function Fact({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="py-4">
      <dt className="text-sm text-sand-dim">{label}</dt>
      <dd className="mt-1 text-base font-medium tabular-nums text-cream">{children}</dd>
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

function TitleEditor({ title, busy, onSave }: { title: string; busy: boolean; onSave: (title: string) => Promise<boolean> }) {
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(title);
  const [syncedTitle, setSyncedTitle] = useState(title);
  if (syncedTitle !== title) {
    // Prop se změnila (uložení na serveru) — srovnat lokální hodnotu během renderu.
    setSyncedTitle(title);
    setValue(title);
  }
  if (!editing) {
    return (
      <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
        <h1 className="site-heading-lg min-w-0 [overflow-wrap:anywhere]">{title}</h1>
        <button type="button" onClick={() => setEditing(true)} className="link-gold-elegant min-h-11 text-sm">Přejmenovat</button>
      </div>
    );
  }
  return (
    <form
      className="max-w-xl"
      onSubmit={async (event) => {
        event.preventDefault();
        if (await onSave(value)) setEditing(false);
      }}
    >
      <label htmlFor="case-title" className="site-form-label">Název zakázky</label>
      <input id="case-title" value={value} onChange={(event) => setValue(event.target.value)} maxLength={120} className="site-input" />
      <div className="mt-3 flex items-center gap-6">
        <button type="submit" disabled={busy} className="site-button-secondary">Uložit název</button>
        <button type="button" onClick={() => { setEditing(false); setValue(title); }} className="link-gold-elegant min-h-11">Zrušit</button>
      </div>
    </form>
  );
}

function DeadlineForm({ deadline, busy, onSave }: { deadline: string | null; busy: boolean; onSave: (deadline: string | null) => Promise<boolean> }) {
  const [value, setValue] = useState(deadline ?? '');
  const [syncedDeadline, setSyncedDeadline] = useState(deadline);
  if (syncedDeadline !== deadline) {
    setSyncedDeadline(deadline);
    setValue(deadline ?? '');
  }
  return (
    <form
      className="mt-4"
      onSubmit={(event) => {
        event.preventDefault();
        void onSave(value || null);
      }}
    >
      <label htmlFor="case-deadline" className="site-form-label">Termín dokončení podle smlouvy</label>
      <input id="case-deadline" type="date" value={value} onChange={(event) => setValue(event.target.value)} className="site-input" />
      <button type="submit" disabled={busy || value === (deadline ?? '')} className="site-button-secondary mt-3 w-full">Uložit termín</button>
    </form>
  );
}

function NoteForm({ busy, onSubmit }: { busy: boolean; onSubmit: (note: string) => Promise<boolean> }) {
  const [note, setNote] = useState('');
  return (
    <form
      className="mt-4"
      onSubmit={async (event) => {
        event.preventDefault();
        if (!note.trim()) return;
        if (await onSubmit(note)) setNote('');
      }}
    >
      <label htmlFor="case-note" className="site-form-label">Poznámka</label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input id="case-note" value={note} onChange={(event) => setNote(event.target.value)} maxLength={500} placeholder="Např. domluven termín přejímky" className="site-input min-w-0 flex-1" />
        <button type="submit" disabled={busy || !note.trim()} className="site-button-secondary shrink-0">Přidat poznámku</button>
      </div>
    </form>
  );
}

function ConsentCheckbox({ checked, onChange }: { checked: boolean; onChange: (value: boolean) => void }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-sand">
      <input type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-gold" />
      <span>
        Přijímám <Link href="/obchodni-podminky" className="link-gold-elegant" target="_blank">obchodní podmínky</Link> a beru na vědomí{' '}
        <Link href="/gdpr" className="link-gold-elegant" target="_blank">zásady ochrany osobních údajů</Link>. {CASE_CONSENT_WORDING_V1}
      </span>
    </label>
  );
}

function DocumentRow({
  document,
  busy,
  justPaid,
  onDownload,
  onPay,
}: {
  document: PublicCase['documents'][number];
  busy: boolean;
  /** Dokument, kvůli kterému se uživatel vrátil z platební brány. */
  justPaid: boolean;
  onDownload: () => Promise<void>;
  onPay: (consent: ReturnType<typeof createCheckoutAuthorization>['consent']) => Promise<void>;
}) {
  const [consent, setConsent] = useState(false);
  return (
    <li className="py-4">
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <div className="text-base font-medium text-cream">{document.title}</div>
          <div className="mt-1 text-sm tabular-nums text-sand-dim">
            {formatDateTime(document.createdAt)} · {document.entitlement === 'included' ? 'v ceně balíčku' : document.status === 'ready' ? 'zaplaceno' : 'čeká na platbu'}
          </div>
        </div>
        {document.status === 'ready' ? (
          <button type="button" disabled={busy} onClick={() => void onDownload()} className={justPaid ? 'site-button-primary' : 'site-button-secondary'}>Stáhnout PDF</button>
        ) : null}
      </div>
      {document.status === 'pending_payment' ? (
        <div className="mt-4 space-y-4">
          <ConsentCheckbox checked={consent} onChange={setConsent} />
          <button
            type="button"
            disabled={busy || !consent}
            onClick={() => void onPay(createCheckoutAuthorization('').consent)}
            className="site-button-secondary"
          >
            Objednávka zavazující k platbě
          </button>
        </div>
      ) : null}
    </li>
  );
}

function DocumentForm({
  definition,
  defaults,
  included,
  priceLabel,
  busy,
  onCancel,
  onSubmit,
}: {
  definition: CaseDocumentDefinition;
  defaults: Record<string, string>;
  included: boolean;
  priceLabel: string;
  busy: boolean;
  onCancel: () => void;
  onSubmit: (values: Record<string, string>, consent: ReturnType<typeof createCheckoutAuthorization>['consent'] | null) => Promise<void>;
}) {
  const [values, setValues] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const field of definition.fields) {
      if (field.shared && defaults[field.key]) initial[field.key] = defaults[field.key];
    }
    return initial;
  });
  const [consent, setConsent] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    formRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }, [definition.kind]);

  const submit = (event: FormEvent) => {
    event.preventDefault();
    void onSubmit(values, included ? null : createCheckoutAuthorization('').consent);
  };

  return (
    <form ref={formRef} onSubmit={submit} className="site-content-card scroll-mt-20 p-5 sm:p-8 lg:scroll-mt-8" aria-labelledby="doc-form-title">
      <h2 id="doc-form-title" className="text-xl">{definition.title}</h2>
      <p className="mt-1 text-base font-medium tabular-nums text-cream">{included ? 'V ceně balíčku' : priceLabel}</p>
      <p className="mt-3 text-base leading-relaxed text-sand">{definition.description}</p>
      <p className="mt-3 text-sm leading-relaxed text-sand">{definition.legalBasis}</p>
      <p className="mt-3 text-sm leading-relaxed text-sand-dim">
        Dokument je standardizovaná šablona sestavená z údajů, které zadáte. Nejde o právní posouzení vaší situace ani o právní službu; u sporných vad nebo vyšších částek doporučujeme advokáta.
      </p>

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {definition.fields.map((field) => {
          const id = `doc-${definition.kind}-${field.key}`;
          const required = isCaseFieldRequired(field, values);
          const common = {
            id,
            name: field.key,
            required,
            value: values[field.key] ?? '',
            onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
              setValues((current) => ({ ...current, [field.key]: event.target.value })),
            className: 'site-input [&>option]:bg-navy-deep',
          };
          return (
            <div key={field.key} className={field.type === 'textarea' ? 'sm:col-span-2' : ''}>
              <label htmlFor={id} className="site-form-label">
                {field.label}{required ? ' *' : ''}
              </label>
              {field.type === 'textarea' ? (
                <textarea {...common} rows={3} placeholder={field.placeholder} maxLength={4000} />
              ) : field.type === 'select' ? (
                <select {...common}>
                  <option value="">— vyberte —</option>
                  {field.options?.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              ) : (
                <input {...common} type={field.type === 'date' ? 'date' : field.type === 'number' ? 'number' : 'text'} placeholder={field.placeholder} maxLength={200} inputMode={field.type === 'money' ? 'decimal' : undefined} />
              )}
              {field.help ? <p className="mt-1.5 text-sm text-sand-dim">{field.help}</p> : null}
            </div>
          );
        })}
      </div>

      {!included ? (
        <div className="mt-8">
          <ConsentCheckbox checked={consent} onChange={setConsent} />
        </div>
      ) : null}

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <button type="submit" disabled={busy || (!included && !consent)} className="site-button-primary">
          {included ? 'Vytvořit dokument' : `Objednávka zavazující k platbě — ${priceLabel}`}
        </button>
        <button type="button" onClick={onCancel} className="site-button-secondary">Zrušit</button>
      </div>
      {!included ? (
        <p className="mt-4 text-sm leading-relaxed text-sand-dim">
          Cena je konečná, prodávající není plátcem DPH. Prodávající: {SELLER_IDENTIFICATION}.
        </p>
      ) : null}
      <p className="mt-4 text-sm leading-relaxed text-sand-dim">Údaje dokumentu se ukládají v zakázce. Jména stran se předvyplní u dalšího dokumentu.</p>
    </form>
  );
}
