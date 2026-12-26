import type { AppLocale } from '@/lib/locale';

const COPY: Record<AppLocale, { network: string; busy: string; incomplete: string; failed: string }> = {
  cs: {
    network: 'Spojení se nezdařilo. Zkontrolujte připojení a zkuste to znovu.',
    busy: 'Příliš mnoho pokusů za sebou. Počkejte chvíli a zkuste to znovu.',
    incomplete: 'Některý povinný údaj chybí nebo není platný. Zavřete toto okno a zkontrolujte formulář.',
    failed: 'Platbu se nepodařilo zahájit. Zkuste to prosím znovu.',
  },
  en: {
    network: 'The connection failed. Check your internet and try again.',
    busy: 'Too many attempts in a row. Wait a moment and try again.',
    incomplete: 'A required detail is missing or invalid. Close this window and check the form.',
    failed: 'The payment could not be started. Please try again.',
  },
  ua: {
    network: 'Не вдалося з’єднатися. Перевірте інтернет і спробуйте ще раз.',
    busy: 'Забагато спроб поспіль. Зачекайте трохи й спробуйте ще раз.',
    incomplete: 'Бракує обов’язкових даних або вони недійсні. Закрийте це вікно та перевірте форму.',
    failed: 'Не вдалося розпочати оплату. Спробуйте ще раз.',
  },
};

export const FREE_DOCUMENT_FAILED: Record<AppLocale, string> = {
  cs: 'Dokument se nepodařilo vytvořit. Zkuste to prosím znovu.',
  en: 'The document could not be created. Please try again.',
  ua: 'Не вдалося створити документ. Спробуйте ще раз.',
};

/** Chyba, jejíž text je určen přímo kupujícímu. */
export class CheckoutRequestError extends Error {}

/** Visící spojení nesmí nechat kupujícího s vypnutým tlačítkem. */
const REQUEST_TIMEOUT_MS = 30_000;

/** Odešle objednávku a vrátí odpověď serveru; při chybě vyhodí srozumitelnou větu. */
export async function postOrder<T extends object>(
  url: string,
  body: unknown,
  locale: AppLocale = 'cs',
  failed: string = COPY[locale].failed,
): Promise<T> {
  const copy = COPY[locale];
  let response: Response;
  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout?.(REQUEST_TIMEOUT_MS),
    });
  } catch {
    throw new CheckoutRequestError(copy.network);
  }
  const data = (await response.json().catch(() => null)) as (T & { error?: unknown; field?: unknown }) | null;
  if (response.ok && data) return data;
  if (response.status === 429) throw new CheckoutRequestError(copy.busy);
  if (response.status === 400 && data?.field) throw new CheckoutRequestError(copy.incomplete);
  // Server odpovídá česky, cizojazyčný kupující proto dostane obecnou větu.
  if (locale === 'cs' && response.status < 500 && typeof data?.error === 'string') {
    throw new CheckoutRequestError(data.error);
  }
  throw new CheckoutRequestError(failed);
}

/** Založí platbu a vrátí adresu platební brány. */
export async function requestCheckoutUrl(body: unknown, locale: AppLocale = 'cs'): Promise<string> {
  const { url } = await postOrder<{ url?: string }>('/api/checkout', body, locale);
  if (!url) throw new CheckoutRequestError(COPY[locale].failed);
  return url;
}

/**
 * Odejde na platební bránu nebo ke stažení. Otevřené okno má vlastní záznam
 * v historii; nahradí se, aby tlačítko Zpět vedlo rovnou do formuláře.
 */
export function leaveCheckout(url: string) {
  if (window.history.state?.shCheckoutOpen) window.location.replace(url);
  else window.location.assign(url);
}

export function checkoutErrorMessage(error: unknown, locale: AppLocale = 'cs'): string {
  return error instanceof CheckoutRequestError ? error.message : COPY[locale].failed;
}
