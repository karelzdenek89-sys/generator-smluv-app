import Link from 'next/link';
import { formatIsoDateCz } from './PortalShell';
import LegislationWatchForm from './LegislationWatchForm';
import { isFeatureEnabled } from '@/lib/feature-flags';
import {
  LEGAL_CHANGE_STATUS_DESCRIPTIONS,
  LEGAL_CHANGE_STATUS_LABELS,
  type LegalChange,
  type LegalChangeStatus,
} from '@/lib/legal/radar';

/** Tvar značky podle stavu: plná, poloviční, prázdná a čárkovaná. Barva je vždy stejná. */
function StatusMark({ status }: { status: LegalChangeStatus }) {
  return (
    <svg viewBox="0 0 12 12" width="12" height="12" className="shrink-0 text-gold" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <circle cx="6" cy="6" r="5" fill={status === 'in_force' ? 'currentColor' : 'none'} strokeDasharray={status === 'proposal' ? '2 2' : undefined} />
      {status === 'approved_pending' ? <path d="M6 1a5 5 0 0 1 0 10Z" fill="currentColor" stroke="none" /> : null}
    </svg>
  );
}

export function LegalStatusBadge({ status }: { status: LegalChangeStatus }) {
  return (
    <span className="inline-flex items-center gap-2 text-sm font-medium leading-snug text-cream" title={LEGAL_CHANGE_STATUS_DESCRIPTIONS[status]}>
      <StatusMark status={status} />
      <span className="inline-block lowercase first-letter:uppercase">{LEGAL_CHANGE_STATUS_LABELS[status]}</span>
    </span>
  );
}

function SourceLinks({ sources }: { sources: LegalChange['sources'] }) {
  return (
    <ul>
      {sources.map((source) => (
        <li key={source.href} className="py-1.5 text-sm leading-relaxed text-sand-dim">
          <a href={source.href} target="_blank" rel="noopener noreferrer" className="link-gold-elegant">{source.label}</a> ({source.publisher})
        </li>
      ))}
    </ul>
  );
}

export default function LegalChangeCard({ change, compact = false }: { change: LegalChange; compact?: boolean }) {
  const watchEnabled = isFeatureEnabled('legislationWatch');
  // V přehledu je karta pod nadpisem sekce, na stránce publika hned pod h1.
  const Heading = compact ? 'h3' : 'h2';
  return (
    <article
      id={change.key}
      className={`scroll-mt-20 py-8 ${compact ? 'grid gap-x-10 gap-y-3 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]' : ''}`}
      aria-labelledby={`${change.key}-title`}
    >
      <div className={compact ? 'space-y-1.5' : 'flex flex-wrap items-baseline gap-x-6 gap-y-1'}>
        <LegalStatusBadge status={change.status} />
        <p className="text-sm leading-relaxed text-sand-dim">{change.dateLabel}</p>
        <p className="text-sm text-sand-dim">Ověřeno <time dateTime={change.verifiedAt}>{formatIsoDateCz(change.verifiedAt)}</time></p>
      </div>

      <div className={compact ? 'min-w-0' : 'mt-3'}>
        <Heading id={`${change.key}-title`} className="text-xl leading-snug">{change.title}</Heading>
        <p className="mt-2 max-w-[65ch] text-base leading-relaxed text-sand">{change.summary}</p>

        {!compact ? (
          <div className="mt-6 grid gap-x-10 gap-y-6 xl:grid-cols-2">
            <div>
              <h4 className="text-base">Co se konkrétně mění</h4>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-base leading-relaxed text-sand marker:text-gold">
                {change.whatChanges.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
            <div>
              <h4 className="text-base">Co máte udělat</h4>
              <ul className="mt-2 list-disc space-y-1.5 pl-5 text-base leading-relaxed text-sand marker:text-gold">
                {change.whatToDo.map((item) => <li key={item}>{item}</li>)}
              </ul>
            </div>
          </div>
        ) : null}

        {change.escalation ? <p className="mt-5 max-w-[65ch] text-sm leading-relaxed text-sand-dim">{change.escalation}</p> : null}

        {change.affectedDocuments.length > 0 ? (
          <div className="mt-4 flex flex-wrap items-center gap-x-5">
            <span className="text-sm text-sand-dim">Dotčené dokumenty</span>
            {change.affectedDocuments.map((document) => (
              <Link key={document.href + document.label} href={document.href} className="link-gold-elegant inline-flex min-h-11 items-center text-base">{document.label}</Link>
            ))}
          </div>
        ) : null}

        {compact ? (
          <div className="mt-1 flex flex-wrap items-start gap-x-7">
            <details className="open:w-full">
              <summary className="inline-flex min-h-11 cursor-pointer items-center text-base text-gold-light underline decoration-gold/35 underline-offset-4 hover:decoration-current">
                Oficiální zdroje ({change.sources.length})
              </summary>
              <SourceLinks sources={change.sources} />
            </details>
            {watchEnabled ? <LegislationWatchForm changeKey={change.key} /> : null}
          </div>
        ) : (
          <>
            <div className="mt-4">
              <h4 className="text-base">Oficiální zdroje</h4>
              <div className="mt-1"><SourceLinks sources={change.sources} /></div>
            </div>
            {watchEnabled ? <LegislationWatchForm changeKey={change.key} /> : null}
          </>
        )}
      </div>
    </article>
  );
}
