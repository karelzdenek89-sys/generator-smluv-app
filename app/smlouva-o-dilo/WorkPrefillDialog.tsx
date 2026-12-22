'use client';

import { useEffect, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { builderCheckboxClass } from '@/app/components/BuilderFormParts';
import { trackEvent } from '@/lib/analytics';
import { parseWorkPrefill, PREFILL_KEY, PREFILL_TTL_MS, type WorkPrefill } from '@/lib/work-prefill';

type Props = {
  draft: {
    workTitle: string;
    workDescription: string;
    priceAmount: string;
    currency: string;
    vatIncluded: boolean;
    vatNonPayer: boolean;
  };
  onApply: (fields: WorkPrefill) => void;
};

function readPreview() {
  try {
    const raw = sessionStorage.getItem(PREFILL_KEY);
    if (!raw) return null;
    if (location.search || raw.length > 512) return null;
    const { fields, expiresAt } = JSON.parse(raw);
    if (!Number.isSafeInteger(expiresAt) || expiresAt > Date.now() + PREFILL_TTL_MS || typeof fields !== 'string') return null;
    const patch = parseWorkPrefill(fields);
    return patch ? { patch, expiresAt } : null;
  } catch {
    return null;
  }
}

export default function WorkPrefillDialog({ draft, onApply }: Props) {
  const dialog = useRef<HTMLDialogElement>(null);
  const countedView = useRef(false);
  // Mounted only after the client-side draft has been restored.
  const [preview, setPreview] = useState(readPreview);
  const [expired, setExpired] = useState(false);
  const [replace, setReplace] = useState(false);

  useEffect(() => {
    try {
      sessionStorage.removeItem(PREFILL_KEY);
    } catch {
      // The form remains available when storage is disabled.
    }
  }, []);

  useEffect(() => {
    if (!preview) return;
    dialog.current?.showModal();
    if (dialog.current?.open && !countedView.current && Date.now() < preview.expiresAt) {
      countedView.current = trackEvent('work_prefill_viewed');
    }
    const timeout = window.setTimeout(() => setExpired(true), Math.max(0, preview.expiresAt - Date.now()));
    return () => clearTimeout(timeout);
  }, [preview]);

  if (!preview) return null;
  const { patch, expiresAt } = preview;
  const overwritten = [
    draft.workTitle && draft.workTitle !== patch.workTitle && 'název',
    patch.workDescription && draft.workDescription && patch.workDescription !== draft.workDescription && 'popis',
    patch.priceAmount && (draft.priceAmount || draft.currency !== 'Kč' || draft.vatIncluded || draft.vatNonPayer) && 'cenu, měnu a DPH',
  ].filter(Boolean);

  function apply() {
    if (Date.now() >= expiresAt) return setExpired(true);
    if (overwritten.length && !replace) return;
    onApply(patch);
    dialog.current?.close('applied');
    const description = document.querySelector<HTMLTextAreaElement>('textarea[name="workDescription"]');
    description?.focus({ preventScroll: true });
    description?.scrollIntoView({ block: 'center' });
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="prefill-heading"
      aria-describedby="prefill-info"
      onClose={(event) => {
        if (countedView.current && Date.now() < expiresAt) {
          countedView.current = false;
          trackEvent(event.currentTarget.returnValue === 'applied' ? 'work_prefill_applied' : 'work_prefill_declined');
        }
        setPreview(null);
      }}
      className="m-auto max-h-[92dvh] w-[calc(100%-2rem)] max-w-lg overscroll-contain rounded-2xl border border-[var(--line-strong)] bg-navy-raised p-5 text-base text-sand backdrop:bg-navy-deep/80 sm:p-8"
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-sm text-sand-dim">Z Majitel365</p>
        <button type="button" aria-label="Zavřít bez předvyplnění" onClick={() => dialog.current?.close()}
          className="-mr-2 grid size-11 place-items-center rounded-full text-sand transition-colors duration-150 hover:bg-navy-high hover:text-cream">
          <X size={20} aria-hidden />
        </button>
      </div>
      <h2 id="prefill-heading" className="site-heading-lg mt-2 text-balance">
        {expired ? 'Platnost náhledu vypršela' : 'Předvyplnit smlouvu o dílo?'}
      </h2>
      {expired ? (
        <p id="prefill-info" role="status" className="mt-3 leading-relaxed">Údaje jsme nepoužili. Přenos můžete znovu spustit v Majitel365.</p>
      ) : (
        <>
          <dl className="rows my-6">
            <div className="py-3">
              <dt className="text-sm text-sand-dim">Název díla</dt>
              <dd className="mt-1 text-base font-semibold text-cream">{patch.workTitle}</dd>
            </div>
            {patch.workDescription && (
              <div className="py-3">
                <dt className="text-sm text-sand-dim">Rozsah prací</dt>
                <dd className="mt-1 text-cream">{patch.workDescription}</dd>
              </div>
            )}
            <div className="py-3">
              <dt className="text-sm text-sand-dim">Sjednaná cena díla</dt>
              <dd className="mt-1 font-medium text-cream tabular-nums">
                {patch.priceAmount
                  ? `${Number(patch.priceAmount).toLocaleString('cs-CZ')} Kč ${patch.vatIncluded ? 'včetně DPH' : 'bez DPH'}`
                  : draft.priceAmount ? 'Zůstane cena z rozepsané smlouvy' : 'Doplníte ručně podle dohody'}
              </dd>
            </div>
          </dl>
          <p id="prefill-info" className="leading-relaxed text-pretty">
            Po potvrzení doplňte podrobný rozsah prací a zkontrolujte cenu i DPH. Vše můžete upravit. Předvyplněním nic neobjednáváte.
          </p>
          {overwritten.length > 0 && (
            <label className="mt-5 flex cursor-pointer items-start gap-3 text-cream">
              <input type="checkbox" checked={replace} onChange={(e) => setReplace(e.target.checked)}
                className={`${builderCheckboxClass} mt-0.5`} />
              Souhlasím s přepsáním těchto údajů v rozepsané smlouvě – {overwritten.join(', ')}.
            </label>
          )}
          <button type="button" disabled={overwritten.length > 0 && !replace} onClick={apply}
            className="site-button-primary mt-6 w-full">
            Předvyplnit smlouvu
          </button>
        </>
      )}
      <button type="button" onClick={() => dialog.current?.close()}
        className="site-button-secondary mt-3 w-full">
        Pokračovat bez přenosu
      </button>
    </dialog>
  );
}
