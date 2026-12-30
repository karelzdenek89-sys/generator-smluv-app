import {
  DPP_MONTHLY_THRESHOLD_2026_CZK,
  MIN_WAGE_HOURLY_2026_CZK,
  MIN_WAGE_MONTHLY_2026_CZK,
} from '../legal-constants-2026';

export const MINIMUM_WAGE_2027_SOURCE = 'https://e-sbirka.gov.cz/sb/2026/171?zalozka=text';
export const DPP_THRESHOLD_2027_SOURCE = 'https://e-sbirka.gov.cz/sb/2026/184';

export const LABOR_RATES_2026 = {
  year: 2026,
  hourlyMinimum: MIN_WAGE_HOURLY_2026_CZK,
  monthlyMinimum: MIN_WAGE_MONTHLY_2026_CZK,
  dppMonthlyThreshold: DPP_MONTHLY_THRESHOLD_2026_CZK,
} as const;

export const LABOR_RATES_2027 = {
  year: 2027,
  hourlyMinimum: 148.3,
  monthlyMinimum: 24_900,
  dppMonthlyThreshold: 12_500,
} as const;

export const CURRENT_LABOR_TERMS_VERSION = 3;
export const LEGACY_LABOR_TERMS_VERSION = 1;

/** Downloads explicitly restore v1/v2. Previews and new samples omit the version. */
export function usesReviewedLaborTerms(version: unknown): boolean {
  return version == null || Number(version) >= 3;
}

export function parseLaborDate(value: unknown): Date | null {
  if (typeof value !== 'string') return null;
  const isoDate = value.trim();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(isoDate)) return null;
  const date = new Date(`${isoDate}T00:00:00.000Z`);
  return Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== isoDate ? null : date;
}

export function getLaborRates(startDate: unknown, fixedEndDate?: unknown) {
  const startYear = parseLaborDate(startDate)?.getUTCFullYear();
  const endYear = parseLaborDate(fixedEndDate)?.getUTCFullYear();

  // A fixed term has a single stated rate. With no breakdown of future hours
  // or pay changes, check it against the higher published floor it overlaps.
  return (startYear ?? 0) >= 2027 || (endYear ?? 0) >= 2027
    ? LABOR_RATES_2027
    : LABOR_RATES_2026;
}

export function getDppDocumentLaborRates(startDate: unknown, fixedEndDate?: unknown) {
  const start = getLaborRates(startDate);
  const last = fixedEndDate ? getLaborRates(startDate, fixedEndDate) : LABOR_RATES_2027;
  return start.year === last.year ? [start] : [start, last];
}

// Výpočet v haléřích a setinách hodiny. Dělení v korunách chybně odmítalo
// i přesnou hranici, např. 444,90 Kč za tři hodiny při minimu 148,30 Kč.
function minimumForHours(minimumHellers: number, hours: number, referenceHours: number) {
  const hundredths = Math.round(hours * 100);
  // U přesnějšího vstupu nezaokrouhlujeme dolů skutečně zadané hodiny.
  const scaledHours = hundredths / 100 === hours ? hundredths : hours * 100;
  return Math.ceil(minimumHellers * scaledHours / (referenceHours * 100)) / 100;
}

export function getMinimumDppRemuneration(hourlyMinimum: number, hours: number) {
  return minimumForHours(Math.round(hourlyMinimum * 100), hours, 1);
}

export function getProportionalMonthlyMinimum(fullTimeMinimum: number, weeklyHours: number) {
  return minimumForHours(fullTimeMinimum * 100, Math.min(weeklyHours, 40), 40);
}

export function formatHourlyMinimum(amount: number, locale: 'cs-CZ' | 'en-GB' | 'uk-UA' = 'cs-CZ') {
  return amount.toLocaleString(locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
