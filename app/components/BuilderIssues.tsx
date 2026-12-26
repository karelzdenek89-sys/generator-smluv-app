'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { AppLocale } from '@/lib/locale';

/**
 * Společná brána mezi formulářem a objednávkou pro všech 14 formulářů.
 *
 * Dokud něco chybí, objednávka se neotevře: chyba se ukáže přímo u pole,
 * souhrn u tlačítka a fokus skočí na první místo k doplnění.
 */
export type BuilderIssue = {
  /** Atribut `name` pole, nebo `fieldName` skupiny tlačítek. */
  field: string;
  /** Krátký název pro souhrn u tlačítka. */
  label: string;
  /** Celá věta, když nejde jen o prázdné pole. */
  message?: string;
  /** Hodnota se teprve píše (rok 0202); hlásit až po pokusu pokračovat. */
  quiet?: boolean;
};

export type InvalidField = { field: string; message: string; quiet?: boolean };

type IssuesState = {
  attempted: boolean;
  issues: readonly BuilderIssue[];
  invalid: readonly InvalidField[];
  required: readonly string[] | null;
  locale: AppLocale;
};

const COPY: Record<AppLocale, { heading: string; required: string }> = {
  cs: { heading: 'Než budete pokračovat, doplňte tyto údaje:', required: 'Doplňte tento údaj.' },
  en: { heading: 'Before you continue, complete these details:', required: 'Please fill in this field.' },
  ua: { heading: 'Перш ніж продовжити, заповніть ці дані:', required: 'Заповніть це поле.' },
};

const BuilderIssuesContext = createContext<IssuesState>({
  attempted: false, issues: [], invalid: [], required: null, locale: 'cs',
});
const NO_INVALID: readonly InvalidField[] = [];

function focusField(field: string) {
  const target = document.querySelector<HTMLElement>(
    `main [name="${field}"], main [data-field-name="${field}"]`,
  );
  if (!target) return;
  for (let fold = target.closest('details'); fold; fold = fold.parentElement?.closest('details') ?? null) {
    fold.open = true;
  }
  target.focus({ preventScroll: true });
  target.scrollIntoView({ block: 'center' });
}

export function useBuilderCheckout(
  issues: readonly BuilderIssue[],
  locale: AppLocale = 'cs',
  { required = null, invalid = NO_INVALID }: {
    /** Pole, bez kterých objednávka neprojde. Právě ta nesou hvězdičku. */
    required?: readonly string[] | null;
    /** Vyplněné hodnoty, které zákon nedovoluje; věty vypisuje BuilderBlockingNotice. */
    invalid?: readonly InvalidField[];
  } = {},
) {
  const [attempted, setAttempted] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showPreviewModal, setShowPreviewModal] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  // Návrat tlačítkem Zpět z platební brány obnoví stránku z paměti prohlížeče
  // i s rozběhnutým odesíláním. Bez tohoto by tlačítko zůstalo navždy vypnuté.
  useEffect(() => {
    const onPageShow = (event: PageTransitionEvent) => {
      if (event.persisted) setIsProcessing(false);
    };
    window.addEventListener('pageshow', onPageShow);
    return () => window.removeEventListener('pageshow', onPageShow);
  }, []);

  // Kdo přechod na bránu sám zastaví, zůstane na stránce; tlačítko se mu vrátí.
  useEffect(() => {
    if (!isProcessing) return;
    const timer = window.setTimeout(() => setIsProcessing(false), 45_000);
    return () => window.clearTimeout(timer);
  }, [isProcessing]);

  /** Vrátí true, když je formulář úplný; jinak ukáže, co chybí. */
  const checkForm = useCallback(() => {
    setAttempted(true);
    const first = issues[0] ?? invalid[0];
    if (first) focusField(first.field);
    return issues.length === 0;
  }, [issues, invalid]);

  const openCheckout = useCallback(() => {
    if (!checkForm()) return;
    setPaymentError(null);
    setShowPreviewModal(true);
  }, [checkForm]);

  const issuesState = useMemo(
    () => ({ attempted, issues, invalid, required, locale }),
    [attempted, issues, invalid, required, locale],
  );

  return {
    issuesState,
    isProcessing,
    setIsProcessing,
    showPreviewModal,
    setShowPreviewModal,
    paymentError,
    setPaymentError,
    checkForm,
    openCheckout,
  };
}

export function BuilderIssuesProvider({ value, children }: { value: IssuesState; children: ReactNode }) {
  return <BuilderIssuesContext.Provider value={value}>{children}</BuilderIssuesContext.Provider>;
}

/** Už se kupující pokusil pokračovat? Potom souhrn nahradí tichý výčet chybějících údajů. */
export function useBuilderAttempted(): boolean {
  return useContext(BuilderIssuesContext).attempted;
}

/** Má pole nést hvězdičku? Null: stránka seznam nevede a platí text popisku. */
export function useFieldRequired(field: string | undefined): boolean | null {
  const { required } = useContext(BuilderIssuesContext);
  return required && field ? required.includes(field) : null;
}

export function useFieldIssue(field: string | undefined): string | null {
  const { attempted, issues, invalid, locale } = useContext(BuilderIssuesContext);
  const issue = field ? issues.find((item) => item.field === field) : undefined;
  if (!issue) return invalid.find((item) => item.field === field && (attempted || !item.quiet))?.message ?? null;
  // Neplatná hodnota se hlásí hned, prázdné pole až po pokusu pokračovat.
  if (issue.message && (attempted || !issue.quiet)) return issue.message;
  return attempted ? COPY[locale].required : null;
}

/** Souhrn nad tlačítkem. Každá položka přenese na své pole. */
export function BuilderIssuesNotice() {
  const { attempted, issues, locale } = useContext(BuilderIssuesContext);
  if (!attempted || issues.length === 0) return null;
  return (
    <div data-builder-issues="" className="mb-4 border-y border-[var(--line-strong)] py-3 text-sm leading-6">
      {/* Ohlásí se jen nadpis: seznam se mění při psaní a čtečka by ho opakovala. */}
      <p role="alert" className="font-semibold text-red-400">{COPY[locale].heading}</p>
      <ul>
        {issues.map((issue) => (
          <li key={`${issue.field}-${issue.label}`}>
            <button
              type="button"
              onClick={() => focusField(issue.field)}
              className="link-gold-elegant min-h-11 text-left first-letter:uppercase"
            >
              {issue.label.replace(/\s*\*$/, '')}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
