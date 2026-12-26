'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { trackEvent } from '@/lib/analytics';
import type { ChecklistTool } from '@/lib/portal/tools';

const STORAGE_PREFIX = 'sh_tool_checklist:';

/**
 * Interaktivní checklist. Stav se drží jen v prohlížeči (per-viewer
 * pohodlí, žádná registrace, žádný e-mail). Výsledek lze vytisknout nebo
 * pokračovat k dokumentu; události měří start / dokončení bez PII.
 */
export default function ChecklistToolView({ tool }: { tool: ChecklistTool }) {
  const allKeys = useMemo(() => tool.sections.flatMap((section) => section.items.map((item) => item.key)), [tool.sections]);
  const [checked, setChecked] = useState<Record<string, boolean>>({});
  const [hydrated, setHydrated] = useState(false);
  const startedRef = useRef(false);
  const completedRef = useRef(false);

  useEffect(() => {
    let restored: Record<string, boolean> = {};
    try {
      const raw = localStorage.getItem(`${STORAGE_PREFIX}${tool.slug}`);
      const parsed = raw ? (JSON.parse(raw) as unknown) : null;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        restored = Object.fromEntries(
          Object.entries(parsed as Record<string, unknown>).filter(([key, value]) => allKeys.includes(key) && value === true),
        ) as Record<string, boolean>;
      }
    } catch {
      // storage may be blocked — checklist still works in memory
    }
    const timer = window.setTimeout(() => {
      setChecked(restored);
      setHydrated(true);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [tool.slug, allKeys]);

  const doneCount = allKeys.filter((key) => checked[key]).length;
  const total = allKeys.length;
  const progress = total === 0 ? 0 : Math.round((doneCount / total) * 100);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(`${STORAGE_PREFIX}${tool.slug}`, JSON.stringify(checked));
    } catch {
      // ignore
    }
    if (doneCount === total && total > 0 && !completedRef.current) {
      completedRef.current = true;
      trackEvent('tool_completed', { tool_key: tool.slug, tool_kind: 'checklist', portal_situation: tool.situation });
    }
  }, [checked, doneCount, total, hydrated, tool.slug, tool.situation]);

  const toggle = (key: string) => {
    if (!startedRef.current) {
      startedRef.current = true;
      trackEvent('tool_started', { tool_key: tool.slug, tool_kind: 'checklist', portal_situation: tool.situation });
    }
    setChecked((current) => ({ ...current, [key]: !current[key] }));
  };

  const reset = () => {
    setChecked({});
    completedRef.current = false;
  };

  return (
    <div className="space-y-12">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <p className="text-base text-sand" role="status" aria-live="polite">
            Splněno <span className="font-semibold tabular-nums text-cream">{doneCount} z {total}</span> bodů{doneCount === total && total > 0 ? ', hotovo' : ''}
          </p>
          <div className="flex gap-6 print:hidden">
            <button type="button" onClick={() => window.print()} className="link-gold-elegant min-h-11 cursor-pointer text-base">
              Vytisknout
            </button>
            <button type="button" onClick={reset} disabled={doneCount === 0} className="min-h-11 cursor-pointer text-base text-sand-dim transition-colors hover:text-cream disabled:cursor-not-allowed disabled:opacity-55">
              Začít znovu
            </button>
          </div>
        </div>
        <div className="mt-2 h-0.5 w-full bg-gold/15 print:hidden" aria-hidden="true">
          <div className="h-full origin-left bg-gold transition-transform duration-200 ease-out" style={{ transform: `scaleX(${progress / 100})` }} />
        </div>
      </div>

      {tool.sections.map((section) => (
        <section key={section.title} aria-label={section.title}>
          <h2 id={`section-${section.title}`} className="mb-3 text-xl">
            {section.title}
          </h2>
          <ul className="rows">
            {section.items.map((item) => {
              const done = Boolean(checked[item.key]);
              const inputId = `${tool.slug}-${item.key}`;
              return (
                <li key={item.key} className="break-inside-avoid">
                  <label htmlFor={inputId} className="flex min-h-14 cursor-pointer items-start gap-4 py-4">
                    <span className="relative mt-0.5 h-5 w-5 shrink-0">
                      <input
                        id={inputId}
                        type="checkbox"
                        checked={done}
                        onChange={() => toggle(item.key)}
                        className="peer h-5 w-5 cursor-pointer appearance-none rounded border border-gold bg-transparent transition-colors checked:bg-gold forced-colors:appearance-auto print:appearance-auto"
                      />
                      <svg viewBox="0 0 20 20" className="pointer-events-none absolute inset-0 hidden h-5 w-5 text-navy peer-checked:block forced-colors:!hidden print:!hidden" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m5 10.5 3.25 3.25L15 6.75" />
                      </svg>
                    </span>
                    <span className="min-w-0 max-w-[65ch]">
                      <span className={`block text-base leading-normal transition-colors ${done ? 'text-sand-dim' : 'text-cream'}`}>{item.label}</span>
                      {item.detail ? <span className="mt-1 block text-sm leading-relaxed text-sand-dim">{item.detail}</span> : null}
                    </span>
                  </label>
                  {item.link ? (
                    <Link href={item.link.href} className="link-gold-elegant -mt-3 mb-2 ml-9 inline-flex min-h-11 items-center text-sm print:hidden">
                      {item.link.label}
                    </Link>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>
      ))}

      <div className="print:hidden">
        <Link
          href={tool.primaryDocument.href}
          onClick={() => trackEvent('tool_result_saved', { tool_key: tool.slug, tool_kind: 'checklist', portal_situation: tool.situation, destination: tool.primaryDocument.href })}
          className="site-button-primary"
        >
          {tool.primaryDocument.label}
        </Link>
        <p className="mt-3 text-sm text-sand-dim">Údaje z checklistu se nikam neodesílají.</p>
      </div>
    </div>
  );
}
