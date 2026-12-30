import { monthlyLoanInterest } from './loan-schedule';
import { parseCzkCents, parseMoney } from './money';

type Issue = { field: string; label: string; message: string; quiet?: boolean };

function validDate(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function repaymentIssues(data: Record<string, unknown>, kind: 'loan' | 'debt', numberInput = false): Issue[] {
  const issues: Issue[] = [];
  const add = (field: string, label: string, message: string) => issues.push({
    field, label, message, quiet: !String(data[field] ?? '').trim(),
  });
  const debt = kind === 'debt';
  if (debt) {
    if (!validDate(data.debtDate)) add('debtDate', 'datum vzniku dluhu', 'Doplňte platné datum k důvodu dluhu.');
    if (data.debtOrigin === 'invoice' && !String(data.invoiceNumber ?? '').trim()) add('invoiceNumber', 'číslo faktury', 'Doplňte číslo faktury.');
    if (data.debtOrigin !== 'loan' && !String(data.debtOriginCustom ?? '').trim()) {
      add('debtOriginCustom', 'důvod dluhu', 'Popište konkrétní plnění nebo událost, ze které dluh vznikl.');
    }
  }
  const principalField = debt ? 'debtAmount' : 'loanAmount';
  const amountOptions = { numberInput };
  const principal = parseMoney(data[principalField]);
  if (principal && (!debt || numberInput) && parseCzkCents(data[principalField], amountOptions) === null) {
    add(principalField, debt ? 'výše dluhu' : 'výše zápůjčky', 'Zadejte částku s nejvýše dvěma desetinnými místy.');
  }
  const rawRate = String(data.interestRate ?? '').trim().replace(',', '.');
  const rate = Number(rawRate);
  if (rawRate && (!/^\d+(?:\.\d{1,6})?$/.test(rawRate) || !Number.isSafeInteger(Math.round(rate * 1_000_000)))) {
    add('interestRate', 'úroková sazba', 'Zadejte nezápornou úrokovou sazbu s nejvýše šesti desetinnými místy.');
  }
  const installments = data.repaymentType === 'installments';
  const dateField = installments ? 'firstPaymentDate' : 'repaymentDate';
  const due = data[dateField];
  if (!validDate(due) || (debt && validDate(data.debtDate) && due < data.debtDate)) {
    add(dateField, installments ? 'datum první splátky' : 'datum splatnosti',
      debt ? 'Doplňte datum splatnosti nejdříve ke dni vzniku dluhu.' : 'Doplňte platné datum splatnosti.');
  }
  if (!installments) return issues;
  const day = Number(data.paymentDay);
  if (!Number.isInteger(day) || day < 1 || day > 31) add('paymentDay', 'den splatnosti', 'Zadejte den měsíce od 1 do 31.');
  const count = Number(data.installmentCount);
  if (!Number.isInteger(count) || count < 1 || count > 360) add('installmentCount', 'počet splátek', 'Zadejte celé číslo od 1 do 360.');
  const amount = parseMoney(data.installmentAmount);
  if (!amount || ((!debt || numberInput) && parseCzkCents(data.installmentAmount, amountOptions) === null)) add('installmentAmount', 'výše splátky', 'Zadejte kladnou splátku s nejvýše dvěma desetinnými místy.');
  else if (!debt && count > 1 && principal && data.interestPayment !== 'end' && amount <= monthlyLoanInterest(Math.round(principal * 100), rate)) {
    add('installmentAmount', 'výše splátky', 'Zvyšte splátku tak, aby vedle měsíčního úroku pokryla i část jistiny.');
  } else if (debt && principal && Math.round(amount * 100) * (count - 1) >= Math.round(principal * 100)) {
    add('installmentCount', 'počet splátek', 'Snižte počet splátek. Dluh by byl splacen už před poslední splátkou.');
  }
  return issues;
}

export function cooperationIssues(data: Record<string, unknown>, numberInput = false): Issue[] {
  const issues: Issue[] = [];
  if (data.revenueModel === 'fixed_fee') {
    if (!parseCzkCents(data.fixedFee, { numberInput })) issues.push({ field: 'fixedFee', label: 'pevná odměna', message: 'Doplňte kladnou měsíční odměnu s nejvýše dvěma desetinnými místy.' });
  } else if (data.revenueModel === 'custom') {
    if (!String(data.revenueDesc ?? '').trim()) issues.push({ field: 'revenueDesc', label: 'odměňování', message: 'Popište způsob odměňování.' });
  } else {
    const a = Number(data.revenueShareA);
    const b = Number(data.revenueShareB);
    if (![data.revenueShareA, data.revenueShareB].every(v => String(v ?? '').trim()) ||
        !Number.isFinite(a + b) || a < 0 || b < 0 || Math.abs(a + b - 100) > 1e-8) {
      issues.push({ field: 'revenueShareA', label: 'podíly', message: 'Zadejte dva nezáporné podíly se součtem 100 %.' });
    }
  }
  if (data.nonCompete && (!Number.isInteger(Number(data.nonCompetePeriod)) || Number(data.nonCompetePeriod) < 1)) {
    issues.push({ field: 'nonCompetePeriod', label: 'doba ochrany kontaktů', message: 'Zadejte kladný celý počet měsíců.' });
  }
  return issues.map(issue => ({ ...issue, quiet: !String(data[issue.field] ?? '').trim() }));
}
