/**
 * Co formulář sbírá a základní dokument nepřevezme, musí kupující vidět před platbou.
 *
 * Test porovnává seznam v lib/basic-tier-omissions.ts se skutečným textem smluv:
 * nové pole jen pro rozšířený dokument ho shodí, dokud se na něj neupozorní.
 *
 * Spuštění: npm run test:basic-tier-omissions
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { BASIC_TIER_OMISSIONS, getBasicTierOmissions } from '../lib/basic-tier-omissions';
import { buildContractSections, type StoredContractData } from '../lib/contracts';

const ROUTES: Record<string, string> = {
  lease: 'najem', car_sale: 'auto', gift: 'darovaci', work_contract: 'smlouva-o-dilo', loan: 'pujcka',
  nda: 'nda', general_sale: 'kupni', employment: 'pracovni', dpp: 'dpp', service: 'sluzby',
  sublease: 'podnajem', power_of_attorney: 'plna-moc', debt_acknowledgment: 'uznani-dluhu', cooperation: 'spoluprace',
};
const contractsSource = readFileSync('lib/contracts.ts', 'utf8');
const META = new Set(['tier', 'notaryUpsell', 'contractType', 'lang', 'packageKey']);

const sampleValue = (key: string): string => {
  if (/date|until|deadline/i.test(key)) return '2031-07-19';
  if (/amount|price|penalty|fee|rate|days|count|hours|months|limit|discount|salary|period/i.test(key) && !/type|method/i.test(key)) return '7919';
  return `Zq${key}`;
};

let checked = 0;
for (const [type, route] of Object.entries(ROUTES)) {
  const page = readFileSync(`app/${route}/page.tsx`, 'utf8');
  const keys = [...new Set(
    [...page.matchAll(/(?:\b(?:formData|form)\.|name=")([A-Za-z]+)/g)].map((match) => match[1]),
  )].filter((key) => !META.has(key) && new RegExp(`\\b${key}\\b`).test(contractsSource));

  const choices = new Map<string, string[]>();
  for (const key of keys) {
    const found = [
      ...page.matchAll(new RegExp(`\\b${key} ?[!=]== ?'([A-Za-z_]+)'`, 'g')),
      ...contractsSource.matchAll(new RegExp(`d\\.${key} ?[!=]== ?'([A-Za-z_]+)'`, 'g')),
    ].map((match) => match[1]);
    if (found.length > 0) choices.set(key, [...new Set(found)]);
  }
  const text = Object.fromEntries(keys.map((key) => [key, choices.get(key)?.[0] ?? sampleValue(key)]));
  const bases: Record<string, unknown>[] = [
    text,
    Object.fromEntries(keys.map((key) => [
      key,
      choices.get(key)?.[0] ?? (/has|is|include|with|non|allow|required|history/i.test(key) ? true : sampleValue(key)),
    ])),
  ];
  for (const [key, values] of choices) for (const value of values) for (const base of bases.slice(0, 2)) bases.push({ ...base, [key]: value });

  const render = (data: Record<string, unknown>, tier: string) =>
    JSON.stringify(buildContractSections({ ...data, contractType: type, tier } as StoredContractData));
  const inBasic = new Set<string>();
  const inComplete = new Set<string>();
  for (const base of bases) {
    const basic = render(base, 'basic');
    const complete = render(base, 'complete');
    for (const key of keys) {
      const without = { ...base, [key]: typeof base[key] === 'boolean' ? false : '' };
      if (render(without, 'basic') !== basic) inBasic.add(key);
      if (render(without, 'complete') !== complete) inComplete.add(key);
      checked += 1;
    }
  }

  // Pole, která formulář v základní variantě vůbec neukáže, kupující vyplnit nemůže.
  const hiddenInBasic = [...page.matchAll(/tier === 'complete' && \(([^]*?)\n {14}\)\}/g)]
    .flatMap((match) => [...match[1].matchAll(/name="([A-Za-z]+)"/g)].map((name) => name[1]));
  const omitted = [...inComplete].filter((key) => !inBasic.has(key) && !hiddenInBasic.includes(key));
  const announced = new Set((BASIC_TIER_OMISSIONS[type] ?? []).flatMap((item) => item.fields));
  assert.deepEqual(
    omitted.filter((key) => !announced.has(key)), [],
    `${type}: základní dokument mlčky vynechá pole; doplňte je do lib/basic-tier-omissions.ts`,
  );
  assert.deepEqual(
    [...announced].filter((key) => inBasic.has(key) && key !== 'securityType'), [],
    `${type}: upozornění tvrdí, že pole v základním dokumentu není, ale je tam`,
  );
}

assert.deepEqual(getBasicTierOmissions('loan', { securityType: 'guarantee', guarantorName: 'Jan' }), ['ručitel']);
assert.deepEqual(getBasicTierOmissions('loan', { securityType: 'none' }), []);
assert.deepEqual(getBasicTierOmissions('nda', { nonCompete: false, nonCompetePeriod: '24 měsíců' }), []);
assert.deepEqual(getBasicTierOmissions('car_sale', { stkValidUntil: '2028-01-01' }, 'en'), ['validity of the STK and emissions tests']);
assert.deepEqual(getBasicTierOmissions('sublease', { breachPenalty: '0' }), []);

console.log(`Základní dokument: ${checked} porovnání, žádné pole se nevynechá mlčky.`);
