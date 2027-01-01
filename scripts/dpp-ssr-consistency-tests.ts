import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { existsSync, readFileSync } from 'node:fs';
import { createServer } from 'node:net';
import { resolve } from 'node:path';
import { setTimeout as delay } from 'node:timers/promises';
import { PRICING_TIER_CONFIG } from '../lib/pricing';

const freeExperiment = process.env.FREE_FUNNEL_EXPERIMENTS_ENABLED === 'true';

function readBuiltHtml(routePath: string): string {
  return readFileSync(resolve('.next/server/app', routePath), 'utf8');
}

async function getFreePort(): Promise<number> {
  return new Promise((resolvePort, reject) => {
    const server = createServer();
    server.once('error', reject);
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      if (!address || typeof address === 'string') {
        server.close();
        reject(new Error('Could not allocate a local port for the DPP SSR audit.'));
        return;
      }
      server.close((error) => {
        if (error) reject(error);
        else resolvePort(address.port);
      });
    });
  });
}

async function readBuiltDppHtml(): Promise<string> {
  const staticPath = resolve('.next/server/app/dpp.html');
  if (existsSync(staticPath)) return readFileSync(staticPath, 'utf8');

  const port = await getFreePort();
  const nextBin = resolve('node_modules/next/dist/bin/next');
  const server = spawn(
    process.execPath,
    [nextBin, 'start', '-H', '127.0.0.1', '-p', String(port)],
    {
      cwd: process.cwd(),
      env: { ...process.env, NEXT_TELEMETRY_DISABLED: '1' },
      stdio: ['ignore', 'pipe', 'pipe'],
      windowsHide: true,
    },
  );
  let serverOutput = '';
  server.stdout.on('data', (chunk) => { serverOutput += String(chunk); });
  server.stderr.on('data', (chunk) => { serverOutput += String(chunk); });

  try {
    for (let attempt = 0; attempt < 80; attempt += 1) {
      if (server.exitCode !== null) {
        throw new Error(`Next server exited before the SSR audit:\n${serverOutput}`);
      }
      try {
        const response = await fetch(`http://127.0.0.1:${port}/dpp`);
        if (response.ok) return await response.text();
      } catch {
        // The server is still starting.
      }
      await delay(250);
    }
    throw new Error(`Timed out waiting for the DPP SSR route.\n${serverOutput}`);
  } finally {
    if (server.exitCode === null) {
      server.kill();
      await Promise.race([once(server, 'exit'), delay(2_000)]);
    }
  }
}

function visibleText(html: string): string {
  return html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, ' ')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;|&#xA0;|&#160;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#x27;|&#39;/gi, "'")
    .replace(/\s+/g, ' ')
    .trim();
}

function htmlBetween(html: string, startMarker: string, endMarker: string): string {
  const start = html.indexOf(startMarker);
  const end = html.indexOf(endMarker, start + startMarker.length);
  assert.ok(start >= 0, `Missing SSR marker: ${startMarker}`);
  assert.ok(end > start, `Missing SSR marker after ${startMarker}: ${endMarker}`);
  return html.slice(start, end);
}

function contractTypesIn(html: string): string[] {
  return Array.from(html.matchAll(/data-contract-type="([^"]+)"/g), (match) => match[1]);
}

function contractCardHtml(html: string, contractType: string): string {
  const marker = `data-contract-type="${contractType}"`;
  const markerIndex = html.indexOf(marker);
  assert.ok(markerIndex >= 0, `Missing ${contractType} contract card`);
  const start = html.lastIndexOf('<a', markerIndex);
  const end = html.indexOf('</a>', markerIndex);
  assert.ok(start >= 0 && end > markerIndex, `Invalid ${contractType} contract card HTML`);
  return html.slice(start, end + 4);
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function main() {
const dppHtml = await readBuiltDppHtml();
const dppText = visibleText(dppHtml);
const homeHtml = readBuiltHtml('index.html');
const homeText = visibleText(homeHtml);
const primaryCatalogHtml = htmlBetween(
  homeHtml,
  'data-homepage-catalog="primary"',
  'data-homepage-catalog="expanded"',
);
const expandedCatalogHtml = htmlBetween(
  homeHtml,
  'data-homepage-catalog="expanded"',
  'data-homepage-catalog-toggle="true"',
);
const primaryDppCardHtml = contractCardHtml(primaryCatalogHtml, 'dpp');
const paidBasicLabel = `od ${PRICING_TIER_CONFIG.basic.priceLabel}`;
// Průvodcovská landing `/dohoda-o-provedeni-prace` byla 2026-09-12 smazána:
// od 2026-08-04 ji next.config přesměrovával na `/dpp`, takže se tu roky
// kontrolovaly cenové texty na stránce, kterou nikdo neviděl. Cenové texty
// pro DPP hlídají níže `dppText` (builder) a `mainArticleText` (blogový
// průvodce) — obojí jsou živé stránky.
const mainArticleHtml = readBuiltHtml('blog/dpp-dohoda-provedeni-prace.html');
const mainArticleText = visibleText(mainArticleHtml);
const comparisonArticleText = visibleText(readBuiltHtml('blog/dpp-dpc-porovnani-2026.html'));
const freeTemplateArticleHtml = readBuiltHtml('blog/dpp-vzor-zdarma-2026.html');
const freeTemplateArticleText = visibleText(freeTemplateArticleHtml);
for (const article of [mainArticleText, freeTemplateArticleText]) {
  const text = article.replace(/\s+/g, ' ');
  for (const amount of ['12 000 Kč', '12 500 Kč', '134,40 Kč', '148,30 Kč']) {
    assert.ok(text.includes(amount), `Missing DPP amount: ${amount}`);
  }
  assert.match(text, /záloha ze samostatného základu daně bez měsíčních slev/);
  assert.match(text, /prosinec 2026/);
}

const faqText = visibleText(readBuiltHtml('faq.html'));

assert.match(mainArticleHtml, /<time[^>]+dateTime="2026-03-18"[^>]*>18\. března 2026<\/time>/);
assert.match(mainArticleHtml, /"datePublished":"2026-03-18T/);
assert.match(mainArticleHtml, /"dateModified":"2026-12-30T/);
assert.match(freeTemplateArticleHtml, /<time[^>]+dateTime="2026-05-20"[^>]*>20\. května 2026<\/time>/);
assert.match(freeTemplateArticleHtml, /"datePublished":"2026-05-20T/);
assert.match(freeTemplateArticleHtml, /"dateModified":"2026-12-30T/);

for (const [sourcePath, articleSlug] of [
  ['app/blog/dpp-dpc-porovnani-2026/page.tsx', 'dpp-dpc-porovnani-2026'],
  ['app/blog/dpp-vzor-zdarma-2026/page.tsx', 'dpp-vzor-zdarma-2026'],
] as const) {
  const source = readFileSync(resolve(sourcePath), 'utf8');
  const inlineCtas = source.match(/<ArticleInlineCta\b[\s\S]*?\/>/g) ?? [];
  assert.ok(inlineCtas.length > 0, `${sourcePath} must contain a measured ArticleInlineCta`);
  for (const inlineCta of inlineCtas) {
    assert.ok(
      inlineCta.includes(`articleSlug="${articleSlug}"`),
      `${sourcePath} contains ArticleInlineCta without articleSlug="${articleSlug}"`,
    );
  }
}

assert.match(faqText, /Před dokončením formuláře se můžete vrátit/);
assert.ok(!faqText.includes('Před zaplacením se můžete vrátit'));
assert.match(faqText, /Bez vaší výslovné žádosti a souhlasu data ze smlouvy žádnému konkrétnímu partnerovi nepředáváme/);
assert.ok(!homeText.includes('k 1. 1. 2026'));
assert.ok(!mainArticleText.includes('k 1. 1. 2026'));
assert.ok(!freeTemplateArticleText.includes('k 1. 1. 2026'));
assert.deepEqual(
  contractTypesIn(primaryCatalogHtml),
  ['lease', 'car_sale', 'dpp', 'employment', 'work_contract'],
  'Homepage primary catalog order must keep DPP in position 3',
);
assert.ok(
  !contractTypesIn(expandedCatalogHtml).includes('dpp'),
  'DPP must not be duplicated in the expanded catalog',
);
assert.match(primaryDppCardHtml, /data-position="3"/);
for (const paidContract of ['lease', 'car_sale', 'employment', 'work_contract']) {
  assert.ok(
    visibleText(contractCardHtml(primaryCatalogHtml, paidContract)).includes(paidBasicLabel),
    `${paidContract} must disclose its basic price on the homepage card before checkout`,
  );
}

if (freeExperiment) {
  assert.match(dppHtml, /<title>DPP zdarma/);
  assert.match(dppHtml, /"lowPrice":"0"/);
  assert.match(dppText, /Základní dokument Zdarma/);
  assert.match(dppText, /Vygenerovat základní DPP zdarma/);
  assert.match(dppText, /Základní PDF ke stažení zdarma, bez platby a bez registrace/);
  assert.match(dppText, /Dostanu základní DPP opravdu zdarma\?/);
  assert.match(dppText, /základní PDF zdarma vygenerujete po dokončení formuláře/);
  assert.match(dppText, /Dokument připraven k vygenerování/);

  const paidBasicClaims = [
    'Základní dokument 99 Kč',
    'Okamžité PDF ke stažení po zaplacení',
    'Stažení ihned po ověřené platbě',
    'Po zaplacení získáte výstup odpovídající zvolené variantě',
    'Náhled před platbou',
    'Dostanu dokument ihned po zaplacení?',
    'Dostupnost odkazu ke stažení 7 dní',
    'PDF odemknete až po dokončení objednávky',
    'Dokument připraven k odemknutí',
    'po zaplacení',
  ];
  for (const claim of paidBasicClaims) {
    assert.ok(
      !dppText.toLocaleLowerCase('cs').includes(claim.toLocaleLowerCase('cs')),
      `free SSR still contains paid Basic claim: ${claim}`,
    );
  }

  assert.match(homeText, /DPP — Dohoda o provedení práce .*? Zdarma/);
  assert.match(primaryDppCardHtml, /data-monetization-mode="free_experiment"/);
  assert.match(primaryDppCardHtml, /ZÁKLADNÍ PDF ZDARMA/);
  assert.match(
    visibleText(primaryDppCardHtml),
    /DPP do 300 hodin ročně\. Základní PDF vytvoříte bez registrace a bez platby\./,
  );
  assert.match(homeText, /Základní DPP zdarma/);
  assert.match(homeText, new RegExp(`Dokumenty ${escapeRegex(paidBasicLabel)}`));
  assert.match(
    homeHtml,
    new RegExp(`základní DPP zdarma, další dokumenty ${escapeRegex(paidBasicLabel)}`, 'i'),
  );
  assert.ok(!mainArticleText.includes('Od 99 Kč · Dle ZP'));
  assert.match(mainArticleText, /Základní PDF 0 Kč · rozšířená varianta 199 Kč/);
  assert.ok(!comparisonArticleText.includes('PDF ke stažení od 99 Kč'));
  assert.match(comparisonArticleText, /Základní PDF 0 Kč · rozšířená varianta 199 Kč/);
  assert.ok(!freeTemplateArticleText.includes('PDF ihned ke stažení po platbě'));
  assert.match(freeTemplateArticleText, /Základní PDF ihned ke stažení zdarma, bez registrace/);
  assert.match(faqText, /Základní DPP je v aktivním experimentu zdarma/);
  assert.match(faqText, /Údaje pro bezplatnou základní DPP jsou v šifrovaném úložišti automaticky smazány po 24 hodinách/);
} else {
  assert.match(dppHtml, /<title>DPP online — dohoda o provedení práce v PDF/);
  assert.match(dppHtml, /"lowPrice":"99"/);
  assert.match(dppText, /Základní dokument 99 Kč/);
  assert.match(dppText, /Okamžité PDF ke stažení po zaplacení/);
  assert.match(dppText, /Dostanu dokument ihned po zaplacení\?/);
  assert.match(dppText, /Co získáte/);
  assert.match(dppText, /PDF odemknete až po dokončení objednávky/);
  assert.ok(!dppText.includes('Vygenerovat základní DPP zdarma'));
  assert.ok(!dppHtml.includes('"lowPrice":"0"'));

  assert.match(
    homeText,
    new RegExp(`DPP — Dohoda o provedení práce .*? ${escapeRegex(paidBasicLabel)}`),
  );
  assert.match(primaryDppCardHtml, /data-monetization-mode="paid"/);
  assert.ok(!primaryDppCardHtml.includes('ZÁKLADNÍ PDF ZDARMA'));
  assert.ok(!primaryDppCardHtml.includes('bez registrace a bez platby'));
  assert.match(mainArticleText, /99–199 Kč · Dle ZP/);
  assert.match(comparisonArticleText, /99–199 Kč/);
  assert.match(freeTemplateArticleText, /PDF ihned ke stažení po platbě/);
  assert.match(faqText, /Základní dokument 99 Kč/);
}

console.log(`DPP SSR consistency tests passed (${freeExperiment ? 'free_experiment' : 'paid'}).`);
}

void main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
