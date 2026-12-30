import { parseCzkCents } from './money';
import type { StoredContractData } from './contracts';

export type LoanScheduleRow = {
  n: number;
  date: string;
  interest: number;
  principalPart: number;
  payment: number;
  balance: number;
};

export type LoanSchedule = {
  principal: number;
  installmentAmount: number;
  annualRate: number;
  rows: LoanScheduleRow[];
  totalPaid: number;
  totalInterest: number;
};

export const LOAN_SCHEDULE_SUBTITLE = 'Splátkový kalendář při řádném a včasném splácení dle čl. IV smlouvy o zápůjčce';
export const LOAN_SCHEDULE_NOTE = 'Poznámka: Splátkový kalendář vychází z předpokladu, že splátky budou hrazeny řádně a včas podle sjednaných termínů. Při prodlení, předčasném splacení nebo mimořádných splátkách se výše úroků a zůstatku přepočítá podle skutečného data úhrady. Úrok je počítán z nesplaceného zůstatku jistiny měsíční sazbou (roční sazba / 12); při řádném splácení se každá splátka započítává nejprve na úroky. Výše poslední splátky je upravena tak, aby přesně odpovídala skutečně nesplacené jistině a úroku ke dni její splatnosti.';

/**
 * Verze výpočtu splátek se zamrazí při objednávce. Dokument se skládá znovu při
 * každém stažení, takže už zaplacená smlouva musí dostat stejná data a částky,
 * jaké strany podepsaly, i když je původní výpočet horší.
 */
export const CURRENT_LOAN_SCHEDULE_VERSION = 4;
export const LEGACY_LOAN_SCHEDULE_VERSION = 1;

export function loanUsesCurrentTerms(data: StoredContractData): boolean {
  return data.legalTemplateVersion !== 1 && Number(data.loanScheduleVersion ?? CURRENT_LOAN_SCHEDULE_VERSION) >= 3;
}

export function loanScheduleNote(data: StoredContractData): string {
  if (!loanUsesCurrentTerms(data)) return LOAN_SCHEDULE_NOTE;
  const allocation = data.interestPayment === 'end'
    ? 'Průběžné splátky snižují jistinu. Sloupec úrok uvádí částku splatnou až s poslední splátkou.'
    : 'Splátka kryje nejprve splatný úrok a poté jistinu.';
  return 'Kalendář předpokládá řádné měsíční splácení. ' +
    (Number(String(data.interestRate).replace(',', '.')) > 0 ? allocation + ' ' : '') +
    'Poslední splátka vyrovná zbývající dluh. Při odchylce od kalendáře se zohlední skutečné platby.';
}

/** Splatnost i-té splátky; 31. den se v kratším měsíci posune na jeho konec, ne do dalšího měsíce. */
function installmentDate(firstDate: string, index: number, legacy: boolean, paymentDay: number): string | null {
  const match = firstDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  if (legacy) return new Date(year, month - 1 + index, day).toLocaleDateString('cs-CZ');
  const lastDay = new Date(year, month + index, 0).getDate();
  return new Date(year, month - 1 + index, Math.min(index && paymentDay ? paymentDay : day, lastDay)).toLocaleDateString('cs-CZ');
}

/**
 * Smlouva sjednává 1/12 roční sazby za období, na celé Kč.
 * Zaokrouhlit až po násobení, přesně i pro půlkoruny (např. 600 Kč při 1 %).
 * Sazba má v textu smlouvy nejvýše šest desetinných míst.
 */
export function monthlyLoanInterest(balanceCents: number, annualRate: number): number {
  if (!Number.isFinite(annualRate) || annualRate <= 0 || !Number.isSafeInteger(balanceCents) || balanceCents <= 0) return 0;
  const millionths = Math.round(annualRate * 1_000_000);
  if (!Number.isSafeInteger(millionths)) return NaN;
  const divisor = BigInt(100 * 100 * 12 * 1_000_000);
  return Number((BigInt(balanceCents) * BigInt(millionths) + divisor / BigInt(2)) / divisor);
}

/** Rozpad splátek na úrok, jistinu a zůstatek. Společný zdroj pro PDF i DOCX. */
export function buildLoanSchedule(data: StoredContractData): LoanSchedule {
  const legacy = data.loanScheduleVersion === LEGACY_LOAN_SCHEDULE_VERSION;
  const current = loanUsesCurrentTerms(data);
  const precise = current && Number(data.loanScheduleVersion ?? CURRENT_LOAN_SCHEDULE_VERSION) >= 4;
  const deferred = current && data.interestPayment === 'end';
  const paymentDay = current ? Number(data.paymentDay) : 0;
  const money = (value: number) => current ? Math.round(value * 100) / 100 : value;
  const principal = precise ? (parseCzkCents(data.loanAmount) ?? 0) / 100 : Number(data.loanAmount);
  const installmentAmount = precise ? (parseCzkCents(data.installmentAmount) ?? 0) / 100 : Number(data.installmentAmount);
  const installmentCount = Math.min(Math.max(Math.trunc(Number(data.installmentCount)), 1), 360);
  const annualRate = Number(current ? String(data.interestRate ?? 0).replace(',', '.') : data.interestRate ?? 0);
  const monthlyRate = annualRate / 12 / 100;
  const firstDate = String(data.firstPaymentDate ?? '');

  const rows: LoanScheduleRow[] = [];
  let accrued = 0;
  let balance = principal;
  for (let i = 1; i <= installmentCount; i += 1) {
    accrued += precise
      ? monthlyLoanInterest(Math.round(balance * 100), annualRate)
      : Math.max(0, Math.round(balance * monthlyRate));
    const available = money(installmentAmount - (deferred ? 0 : accrued));
    const settles = i === installmentCount || (!legacy && available >= balance);
    const interest = !deferred || settles ? accrued : 0;
    accrued -= interest;
    const principalPart = settles ? balance : Math.min(balance, Math.max(0, available));
    const payment = settles ? money(balance + interest) : installmentAmount;
    balance = money(Math.max(0, balance - principalPart));
    rows.push({ n: i, date: installmentDate(firstDate, i - 1, legacy, paymentDay) ?? `splátka ${i}`, interest, principalPart, payment, balance });
    if (balance <= 0) break;
  }

  return {
    principal,
    installmentAmount,
    annualRate,
    rows,
    totalPaid: money(rows.reduce((sum, row) => sum + row.payment, 0)),
    totalInterest: rows.reduce((sum, row) => sum + row.interest, 0),
  };
}

export function loanScheduleSummary({ principal, annualRate, rows, installmentAmount }: LoanSchedule): string[] {
  return [
    `Jistina: ${principal.toLocaleString('cs-CZ')} Kč`,
    `Úroková sazba: ${annualRate.toLocaleString('cs-CZ', { maximumFractionDigits: 6 })} % p. a.`,
    `Počet splátek: ${rows.length}`,
    `Pravidelná splátka: ${installmentAmount.toLocaleString('cs-CZ')} Kč`,
  ];
}
