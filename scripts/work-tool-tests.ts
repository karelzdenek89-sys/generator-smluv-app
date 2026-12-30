import assert from 'node:assert/strict';
import { buildCaseDocumentSnapshot, validateCaseDocumentData } from '@/lib/cases/documents';
import { validateContractPayload } from '@/lib/checkout-validation';
import { calculateExtraWork, extraWorkAdvice, formatWorkPrice, type VatRegime } from '@/lib/portal/extra-work';

function calculate(base: string, extra: string, vat: VatRegime = 'reduced_12') {
  const result = calculateExtraWork(base, extra, vat);
  assert.ok(result.ok, `${base} + ${extra} (${vat})`);
  return result;
}

const example = calculate('250 000 Kč', '35 000');
assert.equal(example.percentLabel, '14 %');
assert.equal(example.vat, 3_420_000);
assert.equal(example.payable, 31_920_000);
assert.equal(example.extraPayable, 3_920_000);
assert.match(extraWorkAdvice('non_binding', example)!.summary, /může.*odstoupit/);
assert.match(extraWorkAdvice('estimate', example)!.summary, /neurčuje pevnou procentní hranici/);
assert.doesNotMatch(extraWorkAdvice('estimate', calculate('100', '90'))!.summary, /15 %/);
assert.match(extraWorkAdvice('additional_scope', example)!.summary, /nezakládá právo/);
assert.match(extraWorkAdvice('fixed', example)!.summary, /jednostranně/);
assert.equal(calculate('250000', '35000', 'standard_21').payable, 34_485_000);
for (const regime of ['reverse_charge', 'none'] as const) {
  const result = calculate('250000', '35000', regime);
  assert.equal(result.vat, 0);
  assert.equal(result.payable, 28_500_000);
}

for (const [extra, expectedLabel, above] of [
  ['24 999,99', '< 10 %', false], ['25 000', '10 %', false], ['25 000,01', '> 10 %', true],
] as const) {
  const result = calculate('250000', extra);
  assert.equal(result.aboveTen, above);
  assert.equal(result.percentLabel, expectedLabel);
}
assert.equal(calculate('0,30', '0,03').aboveTen, false);
assert.equal(calculate('0,29', '0,03').aboveTen, true);
assert.equal(calculate('0,50', '0', 'standard_21').vat, 11);
assert.equal(calculate('0,49', '0,01', 'standard_21').extraPayable, 2);
assert.equal(calculate('1.000,01', '0.03').vat, 12000);
assert.equal(calculate('1.000,01', '0.04').vat, 12001);
assert.equal(formatWorkPrice(123456).replace(/\s/g, ''), '1234,56Kč');
for (const invalid of ['', '-10', '1e4', '100 EUR', '12,3,4', '0.005', '9999999999999999999']) {
  assert.equal(calculateExtraWork('100', invalid, 'standard_21').ok, false);
  assert.equal(extraWorkAdvice('fixed', calculateExtraWork(invalid, '10', 'standard_21')), null);
}
assert.equal(calculateExtraWork('0', '50', 'none').ok, false);

const order = { clientName: 'A', contractorName: 'B', workTitle: 'Montáž', workDescription: 'Montáž oken',
  paymentType: 'with_deposit', priceAmount: '1000.20' };
for (const [depositAmount, expected] of [['', false], ['0', false], ['1.234', false],
  ['1000.21', false], ['1000.20', true], ['0.01', true]] as const) {
  assert.equal(validateContractPayload('work_contract', { ...order, depositAmount }).success, expected);
}
assert.ok(validateContractPayload('work_contract', { ...order, paymentType: 'after_completion' }).success);

const parties = { customerName: 'A', contractorName: 'B', number: '1', date: '2027-01-05' };
const details = { ...parties, description: 'Změna oken', reason: 'customer_request',
  price: '1.234,56 Kč', vatMode: 'reverse_charge', newDeadline: '2027-03-15' };
const valid = validateCaseDocumentData('extra_work_confirmation', details);
assert.ok(valid.ok);
const record = { title: 'Montáž oken', deadline: '2027-03-12', priceAmountCzk: 15000 };
const confirmation = buildCaseDocumentSnapshot('extra_work_confirmation', record, valid.data).sections.flatMap(s => s.body).join(' ');
assert.match(confirmation, /1\s234,56 Kč.*daň přizná objednatel/);
assert.match(confirmation, /15\. 3\. 2027/);
assert.doesNotMatch(confirmation, /bez vlivu/);
for (const price of ['1.2.34', '...', '-100', '12 34']) {
  assert.equal(validateCaseDocumentData('extra_work_confirmation', { ...details, price }).ok, false);
}
const change = validateCaseDocumentData('change_order', { ...parties, subject: 'price',
  originalState: 'Původní cena', newState: 'Zlevnění', priceImpact: '-1 250,05 Kč' });
assert.ok(change.ok);
const priceText = buildCaseDocumentSnapshot('change_order', record, change.data).sections.flatMap(s => s.body).join(' ');
assert.match(priceText, /-1\s250,05 Kč\./);
assert.doesNotMatch(priceText, /Kč Kč/);
console.log('Work tool checks passed: price regimes, VAT, rounding, 10 % boundary, deposits and case documents.');
