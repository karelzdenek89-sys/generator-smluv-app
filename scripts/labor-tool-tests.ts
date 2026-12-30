import assert from 'node:assert/strict';
import { getPortalTool } from '@/lib/portal/tools';
import { getDppLegalIssues, getEmploymentLegalIssues, getLaborValidationMessage } from '@/lib/labor-law-validation';
import { getLaborRates, getProportionalMonthlyMinimum } from '@/lib/legal/labor-rates';
import { validateContractPayload } from '@/lib/checkout-validation';

// Reference values from MPSV, ČSSZ and VZP, independent of production defaults.
for (const [year, fullTime, hourlyHellers, dppThreshold] of [
  [2026, 22400, 13440, 12000],
  [2027, 24900, 14830, 12500],
]) {
  const startDate = `${year}-01-01`;
  assert.deepEqual(getLaborRates(startDate), {
    year, monthlyMinimum: fullTime, hourlyMinimum: hourlyHellers / 100, dppMonthlyThreshold: dppThreshold,
  });
  // Every half-hour up to the annual limit, exact amount and one haléř less.
  for (let halves = 1; halves <= 600; halves++) {
    const data = { remunerationType: 'fixed', startDate, estimatedHours: halves / 2 };
    const exact = hourlyHellers * halves / 2;
    assert.deepEqual(getDppLegalIssues({ ...data, totalRemuneration: exact / 100 }), []);
    const [below] = getDppLegalIssues({ ...data, totalRemuneration: (exact - 1) / 100 });
    assert.equal(below.code, 'dpp_fixed_remuneration_below_minimum');
    assert.equal(below.minimumTotal, exact / 100);
  }
  // Employment accepts hundredths of an hour. Only the final payment rounds up.
  for (let hundredths = 1; hundredths <= 4000; hundredths++) {
    const exact = Math.ceil(fullTime * hundredths / 40);
    const workHours = hundredths / 100;
    assert.equal(getProportionalMonthlyMinimum(fullTime, workHours), exact / 100);
    const data = { workHours, startDate, salaryType: 'monthly' };
    assert.deepEqual(getEmploymentLegalIssues({ ...data, salary: exact / 100 }), []);
    assert.equal(getEmploymentLegalIssues({ ...data, salary: (exact - 1) / 100 })[0].code, 'monthly_wage_below_minimum');
  }
}

const across = {
  employerName: 'Firma', employeeName: 'Anna', taskDescription: 'Inventura', workPlace: 'Brno',
  startDate: '2026-12-30', endDate: '2027-01-03', durationType: 'fixed',
  remunerationType: 'fixed', totalRemuneration: '444,90', estimatedHours: '3',
};
assert.ok(validateContractPayload('dpp', across).success);
assert.ok(validateContractPayload('dpp', { ...across, totalRemuneration: '444.90' }).success);
for (const amount of ['444.899', '1.234', '444,899', '148.300', 444.899]) {
  assert.equal(validateContractPayload('dpp', { ...across, totalRemuneration: amount }).success, false);
  assert.equal(validateContractPayload('dpp', { ...across, remunerationType: 'hourly', hourlyRate: amount }).success, false);
  assert.equal(getEmploymentLegalIssues({ salary: amount, startDate: '2027-01-02' })[0].code, 'labor_pay_invalid');
}
assert.equal(validateContractPayload('dpp', { ...across, totalRemuneration: '444,89' }).success, false);
assert.equal(validateContractPayload('dpp', { ...across, totalRemuneration: '50000', estimatedHours: '300,5' }).success, false);
const [issue] = getDppLegalIssues({ ...across, totalRemuneration: '444,89' });
for (const language of ['cs', 'en', 'ua'] as const) {
  const message = getLaborValidationMessage(issue, language);
  assert.match(message, /444[,.]90/);
  assert.match(message, /148[,.]30/);
}

const wizard = getPortalTool('jaky-vztah-potrebuji');
assert.ok(wizard?.kind === 'wizard');
const hours = wizard.questions.find(q => q.key === 'hours')!;
assert.equal(hours.options.find(o => o.label.includes('neznám'))?.next, 'result:employment_caution');
assert.equal(hours.options.find(o => o.label.includes('Nejvýše 300'))?.next, 'result:dpp');
assert.equal(hours.options.find(o => o.label.includes('i více než polovina'))?.next, 'result:employment');
assert.equal(wizard.questions.flatMap(q => q.options).filter(o => o.next === 'result:dpp').length, 1);
const result = (key: string) => wizard.outcomes.find(o => o.key === key)!.explanation.join(' ').replace(/\s/g, '');
assert.match(result('dpp'), /12500Kč/);
assert.match(result('dpc'), /5000Kč/);
assert.match(result('dpc'), /52týdnů/);
console.log('Labor tools passed for 1,200 DPP durations, 8,000 weekly schedules, cross-year pay and wizard outcomes.');
