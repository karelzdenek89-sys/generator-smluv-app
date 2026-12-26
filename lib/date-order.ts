import type { AppLocale } from '@/lib/locale';

/** Obě data jsou ve tvaru RRRR-MM-DD z pole typu date; prázdné datum se neporovnává. */
export function isEndBeforeStart(start: unknown, end: unknown): boolean {
  const iso = /^\d{4}-\d{2}-\d{2}$/;
  const from = String(start ?? '').trim();
  const to = String(end ?? '').trim();
  return iso.test(from) && iso.test(to) && to < from;
}

/** Rok se teprve píše (0002, 0202); datum je zatím platné, ale hlásit chybu je brzy. */
export const isUnfinishedYear = (date: unknown) => /^0/.test(String(date ?? ''));

export const DATE_ORDER_MESSAGE: Record<AppLocale, string> = {
  cs: 'Konec nesmí být dřív než začátek.',
  en: 'The end date cannot be earlier than the start date.',
  ua: 'Дата закінчення не може бути раніше дати початку.',
};
