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
export const CURRENT_LOAN_SCHEDULE_VERSION = 2;
export const LEGACY_LOAN_SCHEDULE_VERSION = 1;

/** Splatnost i-té splátky; 31. den se v kratším měsíci posune na jeho konec, ne do dalšího měsíce. */
function installmentDate(firstDate: string, index: number, legacy: boolean): string | null {
  const match = firstDate.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) return null;
  const [year, month, day] = match.slice(1).map(Number);
  if (legacy) return new Date(year, month - 1 + index, day).toLocaleDateString('cs-CZ');
  const lastDay = new Date(year, month + index, 0).getDate();
  return new Date(year, month - 1 + index, Math.min(day, lastDay)).toLocaleDateString('cs-CZ');
}

/** Rozpad splátek na úrok, jistinu a zůstatek. Společný zdroj pro PDF i DOCX. */
export function buildLoanSchedule(data: StoredContractData): LoanSchedule {
  const legacy = data.loanScheduleVersion === LEGACY_LOAN_SCHEDULE_VERSION;
  const principal = Number(data.loanAmount);
  const installmentAmount = Number(data.installmentAmount);
  const installmentCount = Math.min(Math.max(Math.trunc(Number(data.installmentCount)), 1), 360);
  const annualRate = Number(data.interestRate ?? 0);
  const monthlyRate = annualRate / 12 / 100;
  const firstDate = String(data.firstPaymentDate ?? '');

  const rows: LoanScheduleRow[] = [];
  let balance = principal;
  for (let i = 1; i <= installmentCount; i += 1) {
    const interest = Math.max(0, Math.round(balance * monthlyRate));
    // Poslední splátka, nebo ta, kterou se dluh doplatí dřív, vyrovná přesně zůstatek a úrok.
    const settles = i === installmentCount || (!legacy && installmentAmount - interest >= balance);
    const principalPart = settles ? balance : Math.min(balance, Math.max(0, installmentAmount - interest));
    const payment = settles ? balance + interest : installmentAmount;
    balance = Math.max(0, balance - principalPart);
    rows.push({ n: i, date: installmentDate(firstDate, i - 1, legacy) ?? `splátka ${i}`, interest, principalPart, payment, balance });
    if (balance <= 0) break;
  }

  return {
    principal,
    installmentAmount,
    annualRate,
    rows,
    totalPaid: rows.reduce((sum, row) => sum + row.payment, 0),
    totalInterest: rows.reduce((sum, row) => sum + row.interest, 0),
  };
}

export function loanScheduleSummary({ principal, annualRate, rows, installmentAmount }: LoanSchedule): string[] {
  return [
    `Jistina: ${principal.toLocaleString('cs-CZ')} Kč`,
    `Úroková sazba: ${annualRate.toLocaleString('cs-CZ', { maximumFractionDigits: 2 })} % p. a.`,
    `Počet splátek: ${rows.length}`,
    `Pravidelná splátka: ${installmentAmount.toLocaleString('cs-CZ')} Kč`,
  ];
}
