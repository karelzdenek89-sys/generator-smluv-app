/**
 * Reads an amount the way a Czech user actually types it into a form.
 *
 * Builders only check that the amount field is non-empty, so anything the
 * server rejects here surfaces as a failed checkout after the user has already
 * pressed pay. Accepting the common notations keeps that from happening:
 * "15000", "15 000", "15 000 Kč", "15000,-", "1.234.567", "15,50", "1 234,50".
 *
 * A trailing group of one or two digits is read as a decimal part; a group of
 * three is a thousands separator, which is how "15.000" and "15,000" are meant
 * in Czech. Returns null when the value cannot be read as a positive amount.
 */

const CURRENCY_TOKENS = /(kč|kc|czk|eur|usd|€|\$)/gi;
/** \s already covers non-breaking and narrow no-break spaces pasted from other apps. */
const WHITESPACE = /\s/g;
const DIGITS_AND_SEPARATORS = /^\d[\d.,]*$/;

export function parseMoney(input: unknown): number | null {
  if (typeof input === 'number') {
    return Number.isFinite(input) && input > 0 ? input : null;
  }
  if (typeof input !== 'string') return null;

  let value = input
    .replace(WHITESPACE, '')
    .replace(CURRENCY_TOKENS, '')
    .replace(/[,.-]+$/, '');

  if (!DIGITS_AND_SEPARATORS.test(value)) return null;

  const lastSeparator = Math.max(value.lastIndexOf(','), value.lastIndexOf('.'));
  if (lastSeparator !== -1) {
    const trailingDigits = value.length - lastSeparator - 1;
    if (trailingDigits === 1 || trailingDigits === 2) {
      const whole = value.slice(0, lastSeparator).replace(/[.,]/g, '');
      value = `${whole}.${value.slice(lastSeparator + 1)}`;
    } else {
      value = value.replace(/[.,]/g, '');
    }
  }

  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : null;
}

/** True when the value can be read as a positive amount. */
export function isValidMoney(input: unknown): boolean {
  return parseMoney(input) !== null;
}

/** § 2254 OZ. Služby se nezapočítávají, pro srovnání použijeme haléře. */
export function exceedsLeaseDepositLimit(rent: unknown, deposit: unknown): boolean {
  const rentCents = Math.round(toAmount(rent) * 100);
  return rentCents > 0 && Math.round(toAmount(deposit) * 100) > 3 * rentCents;
}

/** Limit pro platby v hotovosti (§ 4 zákona č. 254/2004 Sb.). */
export const CASH_LIMIT_CZK = 270_000;

export function isCzk(currency: unknown): boolean {
  return ['', 'kč', 'kc', 'czk'].includes(String(currency ?? '').trim().toLowerCase());
}

/** Cizí měna se přepočítává kurzem ČNB ke dni platby, proto ji tu nelze posoudit. */
export function isCashOverLimit(amount: unknown, currency?: unknown): boolean {
  return isCzk(currency) && (parseMoney(amount) ?? 0) > CASH_LIMIT_CZK;
}

/** Pole smluv, která nesou částku (ne procenta, dny ani kilometry). */
const MONEY_FIELDS = [
  'agentPenalty', 'amount', 'breachPenalty', 'confidentialityPenalty', 'damagePenalty', 'debtAmount',
  'declarationPenalty', 'depositAmount', 'fixedFee', 'hiddenDefectPenalty', 'hourlyRate', 'installmentAmount',
  'loanAmount', 'minLatePenalty', 'monthlyFee', 'ndaPenalty', 'penaltyAmount', 'price', 'priceAmount',
  'purchasePrice', 'rentAmount', 'salary', 'sellerLatePenalty', 'totalPrice', 'totalRemuneration',
  'utilitiesAmount', 'utilityAmount',
] as const;

/**
 * Converts every amount a contract prints to the plain notation ("50 000 Kč" → "50000").
 *
 * Checkout accepts the common Czech notations, while the templates read amounts
 * with Number(). Without this step an accepted amount could print as an em dash
 * or silently drop its clause. Values that are not a positive amount stay as they are.
 */
export function normalizeMoneyFields<T extends object>(data: T): T {
  const source = data as Record<string, unknown>;
  const normalized: Record<string, string> = {};
  for (const field of MONEY_FIELDS) {
    const value = source[field];
    if (typeof value !== 'string') continue;
    const parsed = parseMoney(value);
    if (parsed !== null) normalized[field] = String(parsed);
  }
  return { ...data, ...normalized };
}

/** Částka pro součty na obrazovce; záporné číslo zůstává záporné, nečitelný vstup je nula. */
export function toAmount(input: unknown): number {
  return parseMoney(input) ?? (Number(input) || 0);
}
