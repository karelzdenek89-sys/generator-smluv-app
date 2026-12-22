import type { AppLocale } from '@/lib/locale';

const HEADING: Record<AppLocale, string> = {
  cs: 'Než budete pokračovat, upravte prosím:',
  en: 'Please correct the following before you continue:',
  ua: 'Перш ніж продовжити, виправте, будь ласка:',
};

/**
 * Legal blocks (minimum wage, the 300 h DPP cap…) used to surface only as an
 * alert() after the buyer had already opened the payment modal, typed an
 * e-mail and ticked consent. Showing them next to the generate button stops
 * the modal from opening on a document that can never be paid for.
 */
export default function BuilderBlockingNotice({
  locale,
  messages,
}: {
  locale: AppLocale;
  messages: string[];
}) {
  if (messages.length === 0) return null;
  return (
    <div
      role="alert"
      data-builder-blocking-notice=""
      className="mb-6 border-y border-[var(--line-strong)] py-4 text-sm leading-6"
    >
      <div className="font-semibold text-red-400">{HEADING[locale]}</div>
      <ul className="mt-2 list-disc space-y-2 pl-5 text-sand">
        {messages.map((message, index) => (
          <li key={index}>{message}</li>
        ))}
      </ul>
    </div>
  );
}
