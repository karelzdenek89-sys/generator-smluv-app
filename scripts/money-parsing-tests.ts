/**
 * Guards the amount parsing that gates checkout.
 *
 * Builders only require the amount field to be non-empty, so every notation a
 * user plausibly types has to be accepted here — otherwise the request is
 * rejected after they press pay, which is invisible to them and to us.
 */
import { buildContractSections, type StoredContractData } from '../lib/contracts';
import assert from 'node:assert/strict';
import { parseCzkCents, parseMoney } from '@/lib/money';

const ACCEPTED: [string | number, number][] = [
  ['15000', 15000],
  ['15 000', 15000],
  ['15 000 Kč', 15000],
  ['15000 Kc', 15000],
  ['15000CZK', 15000],
  ['15000,-', 15000],
  ['15 000,-', 15000],
  ['15.000', 15000],
  ['15,000', 15000],
  ['1.234.567', 1234567],
  ['1 234 567 Kč', 1234567],
  ['15,50', 15.5],
  ['15.50', 15.5],
  ['1.234,50', 1234.5],
  ['1 234,50', 1234.5],
  ['15,5', 15.5],
  ['  15000  ', 15000],
  [15000, 15000],
  [15.5, 15.5],
];

const REJECTED: unknown[] = [
  '',
  '   ',
  'abc',
  'zdarma',
  'dohodou',
  '-500',
  '0',
  '0,00',
  'Kč',
  null,
  undefined,
  {},
  [],
  Number.NaN,
  Number.POSITIVE_INFINITY,
  -1,
];

for (const [input, expected] of ACCEPTED) assert.equal(parseCzkCents(input), Math.round(expected * 100), String(input));
for (const input of [...REJECTED, '12,3,4', '0.001', 1.234, '1.234.56', '1 23', '123 EUR', '1e4', '1,-2', '999999999999999']) {
  assert.equal(parseCzkCents(input), null, String(input));
}
assert.equal(parseCzkCents('1.234', { numberInput: true }), null);
assert.equal(parseCzkCents('1.23', { numberInput: true }), 123);
assert.equal(parseCzkCents('0 Kč', { allowZero: true }), 0);
assert.equal(parseCzkCents('-1 234,50 Kč', { allowNegative: true }), -123450);
assert.equal(parseCzkCents('+15,40', { allowNegative: true }), 1540);

let failures = 0;

for (const [input, expected] of ACCEPTED) {
  const actual = parseMoney(input);
  try {
    assert.equal(actual, expected, `parseMoney(${JSON.stringify(input)}) => ${actual}, expected ${expected}`);
  } catch (error) {
    failures += 1;
    console.error(`  FAIL  ${(error as Error).message}`);
  }
}

for (const input of REJECTED) {
  const actual = parseMoney(input);
  try {
    assert.equal(actual, null, `parseMoney(${JSON.stringify(input)}) => ${actual}, expected null`);
  } catch (error) {
    failures += 1;
    console.error(`  FAIL  ${(error as Error).message}`);
  }
}

/** Částka přijatá při objednávce se musí ve smlouvě vytisknout stejně, ať ji zákazník zapsal jakkoli. */
const RENDERED: ReadonlyArray<[string, Record<string, unknown>, Record<string, unknown>, RegExp]> = [
  ['service', { confidentialityPenalty: '50000' }, { confidentialityPenalty: '50 000 Kč' }, /smluvní pokutu ve výši 50\s000 Kč/],
  ['service', { confidentialityPenalty: '50000.5' }, { confidentialityPenalty: '50000,50' }, /smluvní pokutu ve výši 50\s000,5 Kč/],
  ['lease', { rentAmount: '18000', utilityAmount: '3500', depositAmount: '36000' }, { rentAmount: '18 000 Kč', utilityAmount: '3 500', depositAmount: '36.000' }, /činí 21\s500 Kč/],
  ['sublease', { legalTemplateVersion: 1, rentAmount: '15000', breachPenalty: '5000' }, { legalTemplateVersion: 1, rentAmount: '15.000', breachPenalty: '5 000,-' }, /500 Kč\/den/],
  ['sublease', { rentAmount: '15001', breachPenalty: '5000' }, { rentAmount: '15.001', breachPenalty: '5 000,-' }, /1\/30 sjednaného měsíčního podnájemného/],
  ['loan', { loanAmount: '100000' }, { loanAmount: '100 000' }, /100\s000 Kč/],
];
for (const [contractType, plain, typed, expected] of RENDERED) {
  const print = (fields: Record<string, unknown>) =>
    JSON.stringify(buildContractSections({ contractType, tier: 'complete', contractDate: '2026-12-22', ...fields } as StoredContractData));
  try {
    assert.equal(print(typed), print(plain), `${contractType}: ${JSON.stringify(typed)} prints differently from ${JSON.stringify(plain)}`);
    assert.match(print(typed), expected);
  } catch (error) {
    failures += 1;
    console.error(`  FAIL  ${(error as Error).message.slice(0, 300)}`);
  }
}

if (failures > 0) {
  console.error(`\nMoney parsing tests failed: ${failures} case(s).`);
  process.exit(1);
}

console.log(`Money parsing tests passed (${ACCEPTED.length} accepted, ${REJECTED.length} rejected notations).`);
