'use client';

import {
  cloneElement,
  isValidElement,
  useId,
  type ChangeEventHandler,
  type ReactElement,
  type ReactNode,
} from 'react';
import Link from 'next/link';
import { useBuilderAttempted, useFieldIssue, useFieldRequired } from '@/app/components/BuilderIssues';
import type { AppLocale } from '@/lib/locale';

/**
 * Společné stavební prvky všech 14 formulářů: otevřené sekce oddělené vlasovou
 * linkou, viditelné popisky, jednotná zaškrtávátka a klidný postranní sloupec.
 * Vzhled formuláře se mění tady, ne v jednotlivých stránkách.
 */

/** Dva sloupce: formulář a souhrn. Pod 1280 px jde souhrn pod formulář. */
export const builderLayoutClass =
  'site-frame grid gap-12 py-12 xl:grid-cols-[minmax(0,1fr)_380px] xl:gap-16';

/** Jedna část formuláře. Bez rámečku, od předchozí ji dělí linka. */
export const builderSectionClass = 'border-t border-[var(--line)] py-10';

/** Pravý sloupec. Poslední blok (objednávka) v něm zůstává na očích. */
export const builderAsideClass = 'flex min-w-0 flex-col gap-10';

const choiceBase =
  'relative h-5 w-5 shrink-0 cursor-pointer appearance-none border border-sand-dim bg-navy-deep transition-colors duration-150 before:absolute before:opacity-0 checked:before:opacity-100 disabled:cursor-not-allowed disabled:opacity-55 forced-colors:appearance-auto forced-colors:before:hidden';

export const builderCheckboxClass =
  `${choiceBase} rounded-[4px] before:left-[6px] before:top-[2px] before:h-[10px] before:w-[6px] before:rotate-45 before:border-b-2 before:border-r-2 before:border-navy-ink checked:border-gold checked:bg-gold`;

export const builderRadioClass =
  `${choiceBase} rounded-full before:left-1/2 before:top-1/2 before:h-2.5 before:w-2.5 before:-translate-x-1/2 before:-translate-y-1/2 before:rounded-full before:bg-gold checked:border-gold`;

export function BuilderFormHeading({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="mb-10">
      <h2 className="site-heading-lg">{title}</h2>
      {hint ? <p className="mt-3 max-w-[65ch] text-base text-sand">{hint}</p> : null}
    </div>
  );
}

export function SectionTitle({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  return (
    <div className="mb-6">
      <h3 className="text-lg leading-snug">{title}</h3>
      {subtitle ? <p className="mt-1 max-w-[65ch] text-sm leading-6 text-sand-dim">{subtitle}</p> : null}
    </div>
  );
}

/**
 * Překlady nesou popisek i příklad v jednom řetězci („Dispozice (např. 2+kk)“).
 * Popisek patří nad pole, příklad do něj.
 */
function splitLabel(text: string): { label: string; example?: string } {
  const inBrackets = text.match(/^(.+?)\s*\(((?:např\.|e\.g\.|напр\.|наприклад)[^)]*)\)\s*$/i);
  if (inBrackets) return { label: inBrackets[1], example: inBrackets[2] };
  const afterSentence = text.match(/^(.+?[?:.])\s+((?:např\.|e\.g\.|напр\.|наприклад).+)$/i);
  if (afterSentence) return { label: afterSentence[1].replace(/[:.]$/, ''), example: afterSentence[2] };
  const afterComma = text.match(/^(.+?),\s+((?:např\.|e\.g\.|напр\.).+)$/i);
  if (afterComma) return { label: afterComma[1], example: afterComma[2] };
  return { label: text.replace(/(?:\.{3}|…)$/, '') };
}

type ControlProps = {
  id?: string;
  name?: string;
  placeholder?: string;
  required?: boolean;
  'aria-required'?: boolean;
  'aria-invalid'?: boolean;
  'aria-describedby'?: string;
};

export function Field({
  label,
  hint,
  htmlFor,
  className,
  children,
}: {
  label: string;
  hint?: ReactNode;
  /** Když pole není přímo jediným potomkem (např. pole s tlačítkem). */
  htmlFor?: string;
  className?: string;
  children: ReactNode;
}) {
  const autoId = useId();
  const parts = splitLabel(label);
  const control = !htmlFor && isValidElement(children) ? (children as ReactElement<ControlProps>) : null;
  const targetId = htmlFor ?? control?.props.id ?? autoId;
  const takesPlaceholder = control?.type === 'input' || control?.type === 'textarea';
  const issue = useFieldIssue(control?.props.name);
  const issueId = `${targetId}-error`;
  const listed = useFieldRequired(control?.props.name);
  const required = listed ?? (Boolean(control?.props.required) || /\*\s*$/.test(parts.label));

  return (
    <div className={className}>
      <label htmlFor={targetId} className="site-form-label">
        {parts.label.replace(/\s*\*\s*$/, '')}
        {required ? <span aria-hidden="true"> *</span> : null}
      </label>
      {control
        ? cloneElement(control, {
            id: targetId,
            ...(takesPlaceholder && parts.example && !control.props.placeholder
              ? { placeholder: parts.example }
              : {}),
            ...(listed ? { 'aria-required': true } : {}),
            ...(issue ? { 'aria-invalid': true, 'aria-describedby': issueId } : {}),
          })
        : children}
      {issue ? <p id={issueId} className="mt-1.5 text-sm leading-6 text-red-400">{issue}</p> : null}
      {hint ? <p className="mt-1.5 text-sm leading-6 text-sand-dim">{hint}</p> : null}
    </div>
  );
}

/** Jedna volba ano/ne. Řádky patří do seznamu s třídou `rows`. */
export function CheckRow({
  id,
  name,
  checked,
  label,
  hint,
  onChange,
}: {
  id?: string;
  name?: string;
  checked: boolean;
  label: string;
  hint?: string;
  onChange: ChangeEventHandler<HTMLInputElement>;
}) {
  return (
    <label htmlFor={id} className="flex min-h-11 cursor-pointer items-start gap-3 py-4">
      <input
        id={id}
        type="checkbox"
        name={name}
        checked={checked}
        onChange={onChange}
        className={`${builderCheckboxClass} mt-0.5`}
      />
      <span className="min-w-0">
        <span className="block text-base leading-6 text-cream">{label}</span>
        {hint ? <span className="mt-0.5 block text-sm leading-6 text-sand-dim">{hint}</span> : null}
      </span>
    </label>
  );
}

/** Výběr jedné z několika krátkých možností (tlačítka se stavem aria-pressed). */
export function ChoiceButtons<T extends string>({
  label,
  hideLabel = false,
  fieldName,
  options,
  value,
  onChange,
}: {
  label: string;
  /** Když otázku už říká nadpis sekce. */
  hideLabel?: boolean;
  fieldName?: string;
  options: readonly { value: T; label: string; hint?: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const labelId = useId();
  const issue = useFieldIssue(fieldName);
  return (
    <div role="group" aria-labelledby={labelId} aria-describedby={issue ? `${labelId}-error` : undefined}>
      <div id={labelId} className={hideLabel ? 'sr-only' : 'site-form-label'}>{label}</div>
      <div className="grid gap-2 sm:grid-cols-[repeat(auto-fit,minmax(9rem,1fr))]">
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            aria-pressed={value === option.value}
            data-field-name={fieldName}
            data-field-value={fieldName ? option.value : undefined}
            onClick={() => onChange(option.value)}
            className={`flex min-h-12 items-center gap-3 rounded-lg border px-4 py-3 text-left text-base transition-colors duration-150 ${
              value === option.value
                ? 'border-gold bg-navy-high text-cream'
                : 'border-[var(--line-strong)] text-sand hover:border-gold hover:text-cream'
            }`}
          >
            <span
              aria-hidden="true"
              className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                value === option.value ? 'border-gold' : 'border-sand-dim'
              }`}
            >
              {value === option.value ? <span className="h-2.5 w-2.5 rounded-full bg-gold" /> : null}
            </span>
            <span className="min-w-0">
              <span className="block">{option.label}</span>
              {option.hint ? <span className="mt-0.5 block text-sm leading-6 text-sand-dim">{option.hint}</span> : null}
            </span>
          </button>
        ))}
      </div>
      {issue ? <p id={`${labelId}-error`} className="mt-1.5 text-sm leading-6 text-red-400">{issue}</p> : null}
    </div>
  );
}

/** Nepovinné údaje uvnitř sekce. */
export function OptionalFields({ title, children }: { title: string; children: ReactNode }) {
  return (
    <details className="fold mt-6 !border-b-0">
      <summary><span className="fold__title">{title}</span></summary>
      <div className="fold__body">{children}</div>
    </details>
  );
}

/** Nabídka balíčku nad formulářem: jeden řádek, podrobnosti až po rozbalení. */
export function BuilderPackageFold({
  title,
  description,
  notice,
  href,
  linkLabel,
  children,
}: {
  title: string;
  description?: ReactNode;
  notice?: ReactNode;
  href: string;
  linkLabel: string;
  children?: ReactNode;
}) {
  return (
    <details className="fold">
      <summary><span className="fold__title">{title}</span></summary>
      <div className="fold__body max-w-[65ch] space-y-4 text-base leading-7 text-sand">
        {description ? <p>{description}</p> : null}
        {notice ? <p className="text-sm leading-6 text-sand-dim">{notice}</p> : null}
        {children}
        <p>
          <Link href={href} className="link-gold-elegant inline-flex min-h-11 items-center">{linkLabel.replace(/\s*→$/, '')}</Link>
        </p>
      </div>
    </details>
  );
}

const PROGRESS_COPY: Record<AppLocale, { title: string; ready: string; start: string; more: string }> = {
  cs: { title: 'Stav vyplnění', ready: 'Připraveno k pokračování', start: 'Začněte vyplňovat', more: 'Doplňte údaje' },
  en: { title: 'Completion', ready: 'Ready to continue', start: 'Start filling in', more: 'Add the remaining details' },
  ua: { title: 'Стан заповнення', ready: 'Можна продовжити', start: 'Почніть заповнення', more: 'Додайте решту даних' },
};

export function BuilderProgress({
  completion,
  locale = 'cs',
  title,
  hint,
}: {
  completion: number;
  locale?: AppLocale;
  title?: string;
  hint: string;
}) {
  const copy = PROGRESS_COPY[locale];
  const heading = title ?? copy.title;
  return (
    <section>
      <div className="flex items-baseline justify-between gap-4">
        <h3 className="text-lg leading-snug">{heading}</h3>
        <span className="text-base font-semibold tabular-nums text-cream">{completion} %</span>
      </div>
      <div
        role="progressbar"
        aria-label={heading}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={completion}
        className="mt-3 h-1 overflow-hidden rounded-lg bg-navy-high"
      >
        <div className="h-full bg-gold transition-[width] duration-200" style={{ width: `${completion}%` }} />
      </div>
      <p className="mt-3 text-sm leading-6 text-sand">
        {completion === 100 ? copy.ready : completion === 0 ? copy.start : copy.more}
      </p>
      <p className="mt-1 text-sm leading-6 text-sand-dim">{hint}</p>
    </section>
  );
}

const REVIEW_COPY: Record<AppLocale, { important: string; outOf: string }> = {
  cs: { important: 'Důležité', outOf: 'ze 100 bodů' },
  en: { important: 'Important', outOf: 'out of 100 points' },
  ua: { important: 'Важливо', outOf: 'зі 100 балів' },
};

/** Orientační kontrola vyplněných údajů. Stav nese slovo, ne barva. */
export function BuilderReview({
  title,
  locale = 'cs',
  verdict,
  score,
  intro,
  disclaimer,
  warnings,
  okText,
}: {
  title: string;
  locale?: AppLocale;
  verdict?: string;
  score?: number;
  intro?: string;
  disclaimer?: string;
  /** null = zatím není co hodnotit (chybí povinné údaje). */
  warnings: readonly { text: string; level?: string }[] | null;
  okText: string;
}) {
  return (
    <section>
      <h3 className="text-lg leading-snug">{title}</h3>
      {verdict ? (
        <p className="mt-1 text-base text-sand">
          {verdict}
          {typeof score === 'number' ? (
            <span className="text-sm text-sand-dim">, {score} {REVIEW_COPY[locale].outOf}</span>
          ) : null}
        </p>
      ) : null}
      {intro ? <p className="mt-1 text-sm leading-6 text-sand">{intro}</p> : null}
      {warnings && warnings.length > 0 ? (
        <ul className="rows mt-4">
          {warnings.map((warning, index) => (
            <li key={index} className="py-3 text-sm leading-6 text-sand">
              {warning.level === 'high' ? <strong className="font-semibold text-cream">{REVIEW_COPY[locale].important}: </strong> : null}
              {warning.text}
            </li>
          ))}
        </ul>
      ) : warnings ? (
        <p className="mt-3 text-sm leading-6 text-sand">{okText.replace(/^✓\s*/, '')}</p>
      ) : null}
      {disclaimer ? <p className="mt-3 text-sm leading-6 text-sand-dim">{disclaimer}</p> : null}
    </section>
  );
}

/** Textový náhled na papíře (smlouva, předávací protokol). */
export function PaperText({ text }: { text: string }) {
  return (
    <div className="max-h-[420px] overflow-y-auto rounded-lg bg-cream p-6 text-sm leading-6 text-navy-ink" tabIndex={0}>
      {text.split('\n').map((line, index) => (
        <p key={`${index}-${line.slice(0, 12)}`} className={line.trim() ? 'break-words' : 'h-3'}>{line}</p>
      ))}
    </div>
  );
}

/** Objednávka: jediná plocha postranního sloupce, na desktopu zůstává na očích. */
export function BuilderCheckoutPanel({ children }: { children: ReactNode }) {
  return (
    <div className="site-content-card p-6 xl:sticky xl:top-20 xl:max-h-[calc(100dvh-6rem)] xl:overflow-y-auto">
      {children}
    </div>
  );
}

/** Co chybí, než jde pokračovat. Prázdný seznam se nevykreslí. */
export function BuilderMissing({ title, items }: { title: string; items: readonly (string | false | null | undefined)[] }) {
  const attempted = useBuilderAttempted();
  const missing = items.filter(Boolean);
  if (attempted || missing.length === 0) return null;
  return (
    <p className="mb-4 text-sm leading-6 text-sand">
      {title} {missing.join(', ')}.
    </p>
  );
}

/** Formulář otevřený přes balíček: co je vybrané, za kolik a cesta zpět. */
export function BuilderPackageActive({
  title,
  description,
  priceHeading,
  priceLabel,
  note,
  backHref,
  backLabel,
}: {
  title: string;
  description: string;
  priceHeading?: string;
  priceLabel?: string;
  note?: string;
  backHref: string;
  backLabel?: string;
}) {
  return (
    <section className="grid gap-x-16 gap-y-6 border-b border-[var(--line)] py-10 xl:grid-cols-[minmax(0,1fr)_380px]">
      <div>
        <h2 className="site-heading-lg">{title}</h2>
        <p className="mt-3 max-w-[65ch] text-base leading-7 text-sand">{description}</p>
      </div>
      <div className="self-end">
        {priceLabel ? (
          <p className="flex items-baseline justify-between gap-4 text-cream">
            <span className="text-base">{priceHeading}</span>
            <span className="text-xl font-semibold tabular-nums">{priceLabel}</span>
          </p>
        ) : null}
        {note ? <p className="text-sm leading-6 text-sand-dim">{note}</p> : null}
        <Link href={backHref} className="link-gold-elegant inline-flex min-h-11 items-center text-sm">{backLabel}</Link>
      </div>
    </section>
  );
}
