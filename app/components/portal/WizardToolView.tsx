'use client';

import Link from 'next/link';
import { useEffect, useMemo, useRef, useState } from 'react';
import { trackEvent } from '@/lib/analytics';
import type { WizardTool } from '@/lib/portal/tools';

/**
 * Rozhodovací průvodce. Ptá se lidsky, vrací doporučení s vysvětlením a
 * výslovně říká, kdy situace může vyžadovat individuální posouzení.
 * Nikdy nepředstírá právní stanovisko.
 */
export default function WizardToolView({ tool }: { tool: WizardTool }) {
  const [path, setPath] = useState<{ questionKey: string; optionLabel: string }[]>([]);
  const [current, setCurrent] = useState<string>(tool.start);
  const startedRef = useRef(false);
  const movedRef = useRef(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  // Po odpovědi, kroku zpět i novém začátku musí být vidět nadpis dalšího kroku.
  useEffect(() => {
    if (!movedRef.current) return;
    movedRef.current = false;
    const heading = headingRef.current;
    if (!heading) return;
    heading.focus({ preventScroll: true });
    const { top } = heading.getBoundingClientRect();
    if (top < 72 || top > window.innerHeight / 2) heading.scrollIntoView({ block: 'start' });
  }, [current]);

  const questionByKey = useMemo(() => new Map(tool.questions.map((question) => [question.key, question])), [tool.questions]);
  const outcomeByKey = useMemo(() => new Map(tool.outcomes.map((outcome) => [outcome.key, outcome])), [tool.outcomes]);

  const outcome = current.startsWith('result:') ? outcomeByKey.get(current.slice('result:'.length)) ?? null : null;
  const question = outcome ? null : questionByKey.get(current) ?? null;

  const choose = (optionLabel: string, next: string) => {
    if (!startedRef.current) {
      startedRef.current = true;
      trackEvent('tool_started', { tool_key: tool.slug, tool_kind: 'wizard', portal_situation: tool.situation });
    }
    movedRef.current = true;
    setPath((items) => [...items, { questionKey: current, optionLabel }]);
    setCurrent(next);
    if (next.startsWith('result:')) {
      trackEvent('tool_completed', {
        tool_key: tool.slug,
        tool_kind: 'wizard',
        portal_situation: tool.situation,
        tool_outcome: next.slice('result:'.length),
      });
    }
  };

  const restart = () => {
    movedRef.current = true;
    setPath([]);
    setCurrent(tool.start);
  };

  const back = () => {
    const previous = path[path.length - 1];
    if (!previous) return;
    movedRef.current = true;
    setPath((items) => items.slice(0, -1));
    setCurrent(previous.questionKey);
  };

  return (
    <div className="site-content-card max-w-[51rem] p-5 sm:p-8">
      {path.length > 0 ? (
        <div className="mb-6 border-b border-gold/15 pb-5 text-sm leading-relaxed">
          <p className="text-sand-dim">Vaše odpovědi</p>
          <ol className="mt-1 space-y-0.5 text-sand" aria-label="Vaše odpovědi">
            {path.map((step, index) => (
              <li key={`${step.questionKey}-${index}`}>{index + 1}. {step.optionLabel}</li>
            ))}
          </ol>
        </div>
      ) : null}

      {question ? (
        <section>
          <p className="text-sm text-sand-dim">Otázka {path.length + 1}</p>
          <h2 ref={headingRef} tabIndex={-1} className="mt-1 text-xl leading-snug">{question.question}</h2>
          {question.help ? <p className="mt-2 max-w-[65ch] text-base leading-relaxed text-sand">{question.help}</p> : null}
          <div className="mt-6 grid gap-3">
            {question.options.map((option) => (
              <button
                key={option.label}
                type="button"
                onClick={() => choose(option.label, option.next)}
                className="lg-interactive min-h-[3.25rem] cursor-pointer rounded-lg border border-gold/35 px-5 py-3 text-left text-base font-medium leading-snug text-cream active:bg-navy-high"
              >
                {option.label}
              </button>
            ))}
          </div>
          {path.length > 0 ? (
            <button type="button" onClick={back} className="mt-3 min-h-11 cursor-pointer text-base text-sand-dim transition-colors hover:text-cream">
              Zpět na předchozí otázku
            </button>
          ) : null}
        </section>
      ) : null}

      {outcome ? (
        <section>
          <p className="text-sm text-sand-dim">Orientační doporučení</p>
          <h2 ref={headingRef} tabIndex={-1} className="mt-1 text-xl leading-snug">{outcome.title}</h2>
          <p className="mt-3 max-w-[60ch] text-lg leading-relaxed text-cream">{outcome.summary}</p>
          <ul className="mt-4 max-w-[65ch] list-disc space-y-2 pl-5 text-base leading-relaxed text-sand marker:text-gold">
            {outcome.explanation.map((line) => <li key={line}>{line}</li>)}
          </ul>
          {outcome.caution ? (
            <div className="mt-6 border-t border-gold/15 pt-5" role="note">
              <p className="text-base font-semibold text-cream">Situace může vyžadovat individuální posouzení</p>
              <p className="mt-1 max-w-[65ch] text-base leading-relaxed text-sand">{outcome.caution}</p>
            </div>
          ) : null}
          <div className="mt-7 flex flex-wrap gap-3">
            {outcome.documents.map((document, index) => (
              <Link
                key={document.href}
                href={document.href}
                onClick={() => trackEvent('tool_result_saved', { tool_key: tool.slug, tool_kind: 'wizard', portal_situation: tool.situation, destination: document.href, tool_outcome: outcome.key })}
                className={index === 0 ? 'site-button-primary' : 'site-button-secondary'}
              >
                {document.label}
              </Link>
            ))}
          </div>
          {outcome.related.length > 0 ? (
            <div className="mt-4 flex flex-wrap items-center gap-x-5 text-base text-sand-dim">
              <span>Související</span>
              {outcome.related.map((link) => (
                <Link key={link.href} href={link.href} className="link-gold-elegant inline-flex min-h-11 items-center">{link.label}</Link>
              ))}
            </div>
          ) : null}
          <p className="mt-5 max-w-[65ch] text-sm leading-relaxed text-sand-dim">
            Výstup vychází jen z vašich odpovědí a slouží k orientaci; nejde o právní posouzení vaší situace ani o právní službu.
          </p>
          <button type="button" onClick={restart} className="mt-2 min-h-11 cursor-pointer text-base text-sand-dim transition-colors hover:text-cream">
            ← Začít znovu
          </button>
        </section>
      ) : null}
    </div>
  );
}
