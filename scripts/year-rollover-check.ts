/**
 * Kontrola změny roku.
 *
 * `npm run test:year-rollover` běží v CI. Od 1. ledna neprojde, dokud se obsah
 * neprojde a `lib/current-year.ts` neposune. Samotné přepsání konstanty nestačí:
 * níže jsou věty, které v dalším roce přestanou platit nebo zavádějí.
 *
 * `npm run test:year-rollover -- --plan` vypíše, co zbývá, a nic neblokuje.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CURRENT_YEAR, LAST_CONTENT_REVISION_ISO } from '@/lib/current-year';

type YearBoundText = { file: string; text: string; why: string };

/** Platí jen v roce 2026. Po úpravě textu řádek smažte. */
const VALID_ONLY_IN_2026: readonly YearBoundText[] = [
  { file: 'app/blog/dpp-vzor-zdarma-2026/page.tsx', text: 'U DPP vzniká účast při dosažení příjmu ${dppThreshold2026}', why: 'částka bez roku; od 1. 1. 2027 je 12 500 Kč' },
  { file: 'app/blog/dpp-vzor-zdarma-2026/page.tsx', text: 'Pro rok 2026 sledujte rozhodný příjem', why: 'chybí hranice pro rok 2027' },
  { file: 'app/blog/dpp-vzor-zdarma-2026/page.tsx', text: 'Hodinová odměna nesmí být nižší než minimální mzda pro rok 2026', why: 'chybí minimální mzda pro rok 2027' },
  { file: 'app/blog/dpp-vzor-zdarma-2026/page.tsx', text: 'Kč/hod. v roce 2026)', why: 'chybí minimální mzda pro rok 2027' },
  { file: 'app/blog/dpp-dohoda-provedeni-prace/page.tsx', text: 'účast na pojištění při hrubém měsíčním příjmu 12 000 Kč', why: 'popis pro vyhledávač uvádí jen rok 2026' },
  { file: 'app/blog/dpp-dohoda-provedeni-prace/page.tsx', text: '<td>Od 12 000 Kč</td>', why: 'tabulka platí jen pro rok 2026, text pod ní to už říká' },
  { file: 'app/blog/dpp-dohoda-provedeni-prace/page.tsx', text: 'Minimálně ve výši minimální mzdy za hodinu (pro 2026:', why: 'chybí minimální mzda pro rok 2027' },
  { file: 'app/blog/dpp-dohoda-provedeni-prace/page.tsx', text: 'Pojistné: pro rok 2026 sledujte rozhodný příjem', why: 'chybí hranice pro rok 2027' },
  { file: 'app/blog/minimalni-mzda-dpp-pracovni-smlouva-2026/page.tsx', text: 'Aktuální částky minimální mzdy pro rok 2026', why: '„aktuální“ přestane platit' },
  { file: 'app/blog/minimalni-mzda-dpp-pracovni-smlouva-2026/page.tsx', text: 'pracuje s aktuálními limity pro rok 2026', why: 'generátor už používá i limity roku 2027' },
  { file: 'app/blog/flexinovela-zakoniku-prace-2026/page.tsx', text: 'Od 1. 1. 2027 se částky zvyšují na', why: 'budoucí čas' },
  { file: 'lib/blog-articles.ts', text: 'Aktuální přehled minimální mzdy v roce 2026', why: '„aktuální“ přestane platit' },
  { file: 'lib/marketing/contextual-offers.ts', text: 'podle pravidel roku 2026', why: 'formulář hlídá i pravidla roku 2027' },
  { file: 'lib/portal/articles.ts', text: 'DPP 2026 pro zaměstnavatele: 300 hodin, 12 000 Kč, odvody', why: 'titulek pro vyhledávač uvádí hranici roku 2026' },
  { file: 'app/faq/page.tsx', text: 'k roku 2026', why: 'tvrzení o aktuálnosti šablon; změnit až po skutečné revizi' },
  { file: 'app/o-projektu/page.tsx', text: 'platnou v roce 2026', why: 'tvrzení o aktuálnosti šablon; změnit až po skutečné revizi' },
  { file: 'lib/i18n/expat-blog-topics-july-2026.ts', text: 'Monthly minimum for full-time work: CZK ${MIN_WAGE_MONTHLY_2026_CZK', why: 'chybí minimální mzda pro rok 2027 (EN)' },
  { file: 'lib/i18n/expat-blog-topics-july-2026.ts', text: 'with one employer reaches CZK ${DPP_MONTHLY_THRESHOLD_2026_CZK', why: 'částka bez roku (EN)' },
  { file: 'lib/i18n/expat-blog-topics-july-2026.ts', text: 'Місячний мінімум при повному робочому часі: ${MIN_WAGE_MONTHLY_2026_CZK', why: 'chybí minimální mzda pro rok 2027 (UA)' },
  { file: 'lib/i18n/expat-blog-topics-july-2026.ts', text: 'При досягненні ${DPP_MONTHLY_THRESHOLD_2026_CZK', why: 'částka bez roku (UA)' },
  { file: 'lib/i18n/expat-blog-topics-2026.ts', text: '2026 indicative threshold for DPP', why: 'chybí hranice pro rok 2027 (EN)' },
  { file: 'lib/i18n/expat-blog-topics-2026.ts', text: 'з DPP у 2026: 12 000 Kč', why: 'chybí hranice pro rok 2027 (UA)' },
  { file: 'lib/legal/radar.ts', text: 'zpřístupnit do konce roku 2026', why: 'ověřit skutečný stav evropské peněženky; stav se sám nepřepne' },
  { file: 'lib/legal/radar.ts', text: 'Před koncem roku 2026 zkontrolujte', why: 'lhůty paušální daně skončí 11. a 20. 1. 2027' },
  { file: 'lib/portal/tools.ts', text: 'Do 11. 1. 2027 podám', why: 'lhůta skončí 11. 1. 2027' },
];

const planOnly = process.argv.includes('--plan');
const actualYear = Number(
  new Intl.DateTimeFormat('en', { timeZone: 'Europe/Prague', year: 'numeric' }).format(new Date()),
);
const isOpen = (item: YearBoundText) => readFileSync(item.file, 'utf8').includes(item.text);
const describe = (items: readonly YearBoundText[]) => items.map((item) => `- ${item.file}: „${item.text}“ — ${item.why}`).join('\n');
const open = VALID_ONLY_IN_2026.filter(isOpen);

if (planOnly) {
  console.log(`Před změnou roku na 2027 zbývá upravit ${open.length} textů:\n${describe(open)}`);
  process.exit(0);
}

const resolved = VALID_ONLY_IN_2026.filter((item) => !isOpen(item));
assert.equal(resolved.length, 0, `Tyto texty už v souboru nejsou, smažte je ze seznamu ve scripts/year-rollover-check.ts:\n${describe(resolved)}`);

assert.equal(
  CURRENT_YEAR,
  actualYear,
  `CURRENT_YEAR=${CURRENT_YEAR}, ale v Praze je rok ${actualYear}. Před nasazením projděte obsah: npm run test:year-rollover -- --plan`,
);
assert.match(LAST_CONTENT_REVISION_ISO, new RegExp(`^${CURRENT_YEAR}-\\d{2}-\\d{2}$`), 'LAST_CONTENT_REVISION_ISO musí být den skutečné revize v tomto roce.');
if (CURRENT_YEAR > 2026) assert.equal(open.length, 0, `Texty platné jen v roce 2026:\n${describe(open)}`);

console.log(`Year rollover check passed for ${CURRENT_YEAR} (content revision ${LAST_CONTENT_REVISION_ISO}, ${open.length} texts to update for 2027).`);
