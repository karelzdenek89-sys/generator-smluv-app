/**
 * Co zákazník vyplnil a zaplatil, musí být v dokumentu celé, v PDF i v DOCX.
 *
 * Nález mobilního auditu 26. 12. 2026: dlouhý popis díla se tiše uřízl (PDF 800,
 * pole 1000 znaků) a DOCX zápůjčky neměl splátkový kalendář ani podpis ručitele.
 *
 * Spuštění: npm run test:document-fidelity
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { mock } from 'node:test';
import { NextRequest } from 'next/server';
import { GET as downloadPaid } from '../app/api/contracts/download/route';
import { POST as downloadFree } from '../app/api/contracts/free/download/route';
import { type ContractType, type StoredContractData } from '../lib/contracts';
import { renderContractDocx } from '../lib/docx';
import { buildLoanSchedule, LEGACY_LOAN_SCHEDULE_VERSION } from '../lib/loan-schedule';
import { renderContractPdf } from '../lib/pdf';
import { extractPdfText } from '../lib/pdf-text';
import { freeDocumentKey } from '../lib/free-documents';
import { hasExpatTranslationAnnex } from '../lib/i18n/expat-translation-registry';
import { redis } from '../lib/redis';
import { stripe } from '../lib/stripe';

const ITEMS = 120;
const people = { contractDate: '2026-12-01', tier: 'complete' } as const;

/** Víceřádková pole formulářů, která se tisknou do smlouvy. */
const LONG_FIELDS: Array<{ type: ContractType; fields: string[]; data: Record<string, unknown> }> = [
  { type: 'lease', fields: ['equipmentList', 'knownDefects'], data: { landlordName: 'Jan Novák', tenantName: 'Petr Svoboda', propertyAddress: 'Praha 1', rentAmount: '18000', depositAmount: '36000', startDate: '2027-01-01', duration: 'fixed', endDate: '2027-12-31' } },
  { type: 'car_sale', fields: ['knownDefects', 'equipmentIncluded', 'documentsIncluded'], data: { sellerName: 'Jan Novák', buyerName: 'Petr Svoboda', carMake: 'Škoda', carModel: 'Octavia', carVIN: 'TMB12345678901234', carMileage: '120000', priceAmount: '250000' } },
  { type: 'gift', fields: ['thingDescription'], data: { donorName: 'Jan Novák', doneeName: 'Petr Svoboda', giftType: 'thing' } },
  { type: 'work_contract', fields: ['workDescription'], data: { clientName: 'Jan Novák', contractorName: 'Petr Svoboda', workTitle: 'Rekonstrukce', workLocation: 'Praha', priceAmount: '120000', startDate: '2027-01-01', endDate: '2027-02-01' } },
  { type: 'nda', fields: ['confidentialInfoDesc', 'purposeOfDisclosure'], data: { disclosingParty: 'Alfa s.r.o.', receivingParty: 'Beta s.r.o.', confidentialityDurationYears: '3' } },
  { type: 'general_sale', fields: ['itemDescription', 'knownDefects'], data: { sellerName: 'Jan Novák', buyerName: 'Petr Svoboda', price: '25000' } },
  { type: 'employment', fields: ['jobDescription'], data: { employerName: 'Alfa s.r.o.', employeeName: 'Jan Novák', jobTitle: 'Technik', workPlace: 'Praha', startDate: '2027-01-01', salary: '40000', salaryType: 'monthly', employmentType: 'indefinite' } },
  { type: 'dpp', fields: ['taskDetails'], data: { employerName: 'Alfa s.r.o.', employeeName: 'Jan Novák', taskDescription: 'IT podpora', workPlace: 'Praha', estimatedHours: '80', remunerationType: 'fixed', totalRemuneration: '20000', startDate: '2027-01-01', endDate: '2027-12-31' } },
  { type: 'service', fields: ['serviceDescription', 'serviceDetails'], data: { providerName: 'Alfa s.r.o.', clientName: 'Beta s.r.o.', priceModel: 'monthly', monthlyFee: '15000', startDate: '2027-01-01' } },
  { type: 'sublease', fields: ['equipmentList', 'knownDefects'], data: { landlordName: 'Jan Novák', tenantName: 'Petr Svoboda', flatAddress: 'Praha 1', rentAmount: '15000', startDate: '2027-01-01', duration: 'fixed', endDate: '2027-12-31', landlordConsent: 'yes' } },
  { type: 'power_of_attorney', fields: ['customScope'], data: { principalName: 'Jan Novák', agentName: 'Petr Svoboda', poaType: 'special' } },
  { type: 'cooperation', fields: ['cooperationDetails', 'partyAContribution', 'partyBContribution'], data: { partyAName: 'Alfa s.r.o.', partyBName: 'Beta s.r.o.', cooperationDescription: 'Projekt', cooperationGoal: 'Prodej', feeMode: 'fixed', fixedFee: '20000' } },
];

const docxText = async (data: StoredContractData) => docxBufferText(await renderContractDocx(data));
async function docxBufferText(buffer: Buffer): Promise<string> {
  const { default: JSZip } = await import('jszip');
  const zip = await JSZip.loadAsync(buffer);
  const xml = await zip.file('word/document.xml')!.async('string');
  return xml.replace(/<\/w:p>/g, '\n').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\u00a0/g, ' ');
}
const squash = (text: string) => text.replace(/\s+/g, '');

async function longTextIsComplete() {
  const cases = LONG_FIELDS.flatMap(({ type, fields, data }) => fields.map((field) => ({ type, field, data })));
  await Promise.all(cases.flatMap(({ type, field, data }) => [' ', '\n'].map(async (separator) => {
    const value = `${Array.from({ length: ITEMS }, (_, i) => `[${field}${i + 1}] práce;`).join(separator)}${separator}KONEC-${field}`;
    const contract = { ...people, ...data, contractType: type, [field]: value } as StoredContractData;
    for (const [format, text] of [['PDF', await extractPdfText(await renderContractPdf(contract))], ['DOCX', await docxText(contract)]] as const) {
      const plain = squash(text);
      const label = `${type}.${field} ${format} (${separator === ' ' ? 'odstavec' : 'řádky'})`;
      const missing = Array.from({ length: ITEMS }, (_, i) => i + 1).filter((n) => !plain.includes(`[${field}${n}]`));
      assert.deepEqual(missing, [], `${label}: v dokumentu chybí část textu`);
      assert.ok(plain.includes(`KONEC-${field}`), `${label}: chybí konec textu`);
    }
  })));
  return cases.length * 4;
}

async function loanScheduleMatches() {
  const loan = {
    ...people, contractType: 'loan', lenderName: 'Marie Věřitelová', borrowerName: 'Lukáš Dlužník', loanAmount: '100000',
    isInterestBearing: true, interestRate: '6', repaymentType: 'installments', installmentCount: '24', installmentAmount: '4500',
    firstPaymentDate: '2027-01-31', paymentDay: '31', securityType: 'guarantee', guarantorName: 'Eva Ručitelová',
  } as unknown as StoredContractData;
  const { rows, totalPaid, totalInterest } = buildLoanSchedule(loan);

  assert.deepEqual(rows.slice(0, 4).map((row) => row.date.replace(/\s/g, '')), ['31.1.2027', '28.2.2027', '31.3.2027', '30.4.2027'], 'splátka 31. dne nesmí přejít do dalšího měsíce');
  assert.equal(rows.at(-1)!.balance, 0);
  assert.equal(rows.reduce((sum, row) => sum + row.principalPart, 0), 100000);
  assert.equal(totalPaid, 100000 + totalInterest, 'zaplaceno = jistina + úroky');

  const halfCrown = { ...loan, loanAmount: '600', interestRate: '1', installmentAmount: '300', installmentCount: '2' };
  const exact = buildLoanSchedule(halfCrown);
  assert.equal(exact.rows[0].interest, 1, 'půlkoruna se zaokrouhlí nahoru podle sjednaného pravidla');
  assert.equal(exact.totalPaid, 601);
  assert.equal(buildLoanSchedule({ ...halfCrown, loanScheduleVersion: 3 }).totalPaid, 600, 'historická objednávka v3');
  const fractional = buildLoanSchedule({ ...halfCrown, loanAmount: '1 234,56 Kč', installmentAmount: '500,55', interestRate: '0' });
  assert.equal(fractional.rows[1].payment, 734.01);
  assert.equal(fractional.totalPaid, 1234.56);
  const deferred = { ...loan, loanScheduleVersion: 3, interestPayment: 'end', interestRate: '6,0',
    firstPaymentDate: '2027-01-21', installmentCount: '3', installmentAmount: '40000', transferMethod: 'cash' };
  const end = buildLoanSchedule(deferred);
  assert.deepEqual(end.rows.map(r => [r.date.replace(/\s/g, ''), r.interest, r.payment]), [
    ['21.1.2027', 0, 40000], ['28.2.2027', 0, 40000], ['31.3.2027', 900, 20900],
  ]);
  assert.equal(end.totalPaid, 100900);
  const v2 = buildLoanSchedule({ ...deferred, loanScheduleVersion: 2, interestRate: '6' });
  assert.equal(v2.rows[0].interest, 500);
  assert.equal(v2.rows[1].date.replace(/\s/g, ''), '21.2.2027');
  const debt = { ...deferred, contractType: 'debt_acknowledgment', debtAmount: '100000', currency: 'EUR',
    creditorName: 'Anna', debtorName: 'Jan', debtOrigin: 'invoice', invoiceNumber: 'FV2027', debtDate: '2027-01-15', debtOriginCustom: 'opravu kola' } as StoredContractData;
  for (const render of [docxText, async (d: StoredContractData) => extractPdfText(await renderContractPdf(d))]) {
    const text = squash(await render(debt));
    assert.ok(text.includes('40000EUR') && text.includes('FV2027') && text.includes('opravukola'));
    assert.ok(!text.includes('40000Kč'));
    assert.ok(!squash(await render({ ...deferred, tier: 'basic' })).includes('EvaRučitelová'));
    const agreement = squash(await render({ ...deferred, installmentAmount: '40 000 Kč' }));
    assert.ok(agreement.includes('100900') && agreement.includes('20900'));
  }
  const cover = squash(await extractPdfText(await renderContractPdf({ ...people, contractType: 'service',
    pricingType: 'hourly', hourlyRate: '1750', totalPrice: '20000', monthlyFee: '15000' })));
  assert.ok(cover.includes('Hodinovásazba:1750Kč/hod.') && !cover.includes('15000Kč'));

  const early = buildLoanSchedule({ ...loan, installmentAmount: '9000' } as StoredContractData);
  assert.ok(early.rows.length < 24);
  assert.equal(early.totalPaid, 100000 + early.totalInterest, 'dřívější doplacení nesmí součet navýšit');

  // Zaplacená smlouva se při stažení skládá znovu: musí zůstat taková, jakou strany podepsaly.
  const signed = { ...loan, loanScheduleVersion: LEGACY_LOAN_SCHEDULE_VERSION } as StoredContractData;
  const old = buildLoanSchedule(signed);
  assert.deepEqual(old.rows.slice(0, 4).map((row) => row.date.replace(/\s/g, '')), ['31.1.2027', '3.3.2027', '31.3.2027', '1.5.2027'], 'starší objednávka: změnila se data splátek');
  const oldEarly = buildLoanSchedule({ ...signed, installmentAmount: '9000' } as StoredContractData);
  assert.deepEqual([oldEarly.rows.length, oldEarly.rows.at(-1)!.payment, oldEarly.totalPaid], [12, 9000, 108000], 'starší objednávka: změnily se částky');
  assert.match((await extractPdfText(await renderContractPdf(signed))).replace(/\s/g, ''), /1\.5\.2027/);
  const download = readFileSync('app/api/contracts/download/route.ts', 'utf8');
  assert.match(download, /loanScheduleVersion: draft\.loanScheduleVersion \?\? LEGACY_LOAN_SCHEDULE_VERSION/);
  assert.match(readFileSync('app/api/checkout/route.ts', 'utf8'), /loanScheduleVersion: CURRENT_LOAN_SCHEDULE_VERSION/);

  // Dřív zaplacená smlouva si při novém stažení drží ID i otisk, které má podepsaný výtisk.
  const lease = { ...people, contractType: 'lease', landlordName: 'Marie Nováková', tenantName: 'Lukáš Dvořák' } as StoredContractData;
  const traceOf = async (data: StoredContractData) => (await extractPdfText(await renderContractPdf(data))).match(/SH-\d{4}-[0-9A-F]{8}/)?.[0];
  for (const paid of [loan, lease]) {
    const id = await traceOf(paid);
    assert.ok(id, 'dokument musí nést ID');
    assert.equal(await traceOf({ ...paid, loanScheduleVersion: LEGACY_LOAN_SCHEDULE_VERSION } as StoredContractData), id);
  }

  const documents = { PDF: await extractPdfText(await renderContractPdf(loan)), DOCX: await docxText(loan) };
  for (const [format, text] of Object.entries(documents)) {
    const plain = squash(text);
    for (const row of rows) assert.ok(plain.includes(squash(`${row.date}${format === 'PDF' ? '' : row.interest.toLocaleString('cs-CZ')}`)), `${format}: chybí splátka ${row.n}`);
    assert.ok(plain.includes(squash(totalPaid.toLocaleString('cs-CZ'))), `${format}: chybí součet`);
    assert.match(text, /Eva Ručitelová/, `${format}: chybí ručitel`);
  }
  assert.match(documents.DOCX, /Ručitel: Eva Ručitelová/, 'DOCX: ručitel nemá podpisový řádek');
  assert.doesNotMatch(documents.DOCX, /Varianta|\bloan\b|\bcomplete\b/, 'DOCX nesmí ukazovat vnitřní označení');

  const plainLoan = await docxText({ ...loan, securityType: 'none', guarantorName: '' } as StoredContractData);
  assert.doesNotMatch(plainLoan, /Ručitel:/);
}

/**
 * Rok v ID patří objednávce, ne dnešku: smlouva z prosince stažená znovu v lednu
 * musí nést stejné ID jako podepsaný výtisk. Jde přes skutečné stahovací cesty.
 */
function fakeOrderStorage() {
  process.env.SMLOUVAHNED_FAKE_REDIS = '1';
  process.env.STRIPE_SECRET_KEY = 'unused-in-tests';
  Object.assign(stripe.checkout.sessions, {
    retrieve: async (id: string) => ({ id, payment_status: 'paid', client_reference_id: id.replace('cs_test_', ''), metadata: {} }),
  });
}

async function idKeepsOrderYear() {
  const payload = { ...people, contractType: 'lease', landlordName: 'Marie Nováková', tenantName: 'Lukáš Dvořák' };
  const headers = { 'content-type': 'application/json', host: 'www.smlouvahned.cz', origin: 'https://www.smlouvahned.cz', 'x-forwarded-for': '203.0.113.10' };
  const idFrom = async (response: Response) => {
    assert.equal(response.status, 200, 'stažení musí projít');
    const text = await extractPdfText(Buffer.from(await response.arrayBuffer()));
    const ids = new Set(text.match(/SH-\d{4}-[0-9A-F]{8}/g));
    assert.equal(ids.size, 1, 'celý dokument nese jedno ID');
    return [...ids][0];
  };
  const paid = (draftId: string) => downloadPaid(new NextRequest(`https://www.smlouvahned.cz/api/contracts/download?session_id=cs_test_${draftId}`)).then(idFrom);
  const freeId = '11111111-2222-4333-8444-555555555555';
  const free = () => downloadFree(new Request('https://www.smlouvahned.cz/api/contracts/free/download', { method: 'POST', headers, body: JSON.stringify({ freeId, token: 'token' }) })).then(idFrom);

  const createdAt = '2026-12-30T10:00:00.000Z';
  mock.timers.enable({ apis: ['Date'], now: new Date('2026-12-30T10:05:00Z') });
  try {
    const order = { contractType: 'lease', tier: 'complete', payload, paid: true, createdAt };
    await redis.set('contract:draft:december', { ...order, paidAt: createdAt });
    // Pozdní platba: objednávka z 2026, zaplacená až po Novém roce.
    await redis.set('contract:draft:late', { ...order, paid: false });
    // Vznikla 31. 12. ve 23:30 UTC, v Praze už byl rok 2027.
    await redis.set('contract:draft:midnight', { ...order, createdAt: '2026-12-31T23:30:00.000Z' });
    // Poškozené datum nesmí zákazníkovi zablokovat stažení.
    await redis.set('contract:draft:broken', { ...order, createdAt: 'neplatné' });
    await redis.set(freeDocumentKey(freeId), {
      freeId, contractType: 'lease', tier: 'basic', lang: 'cs', payload: { ...payload, tier: 'basic' }, policy: { mode: 'free_experiment' },
      downloadToken: 'token', createdAt, expiresAt: '2027-02-01T00:00:00.000Z', downloadCount: 0,
    });

    const december = await paid('december');
    const freeDecember = await free();
    assert.match(december, /^SH-2026-/);
    assert.match(freeDecember, /^SH-2026-/);

    mock.timers.setTime(Date.parse('2027-01-05T10:00:00Z'));
    assert.equal(await paid('december'), december, 'opakované stažení v lednu změnilo ID podepsané smlouvy');
    assert.equal(await free(), freeDecember, 'dokument zdarma: opakované stažení změnilo ID');
    const late = await paid('late');
    assert.match(late, /^SH-2026-/);
    assert.equal(await paid('late'), late);
    assert.match(await paid('midnight'), /^SH-2027-/);
    assert.match(await paid('broken'), /^SH-2027-/);
  } finally {
    mock.timers.reset();
  }
}

/**
 * Datum uzavření smlouvy, na které formulář nemá pole, patří objednávce. Kopie stažená
 * později se od podepsané smí lišit jen datem vygenerování.
 */
async function contractDateKeepsOrderDay() {
  const types = [...LONG_FIELDS, { type: 'loan', data: { lenderName: 'Marie Věřitelová', borrowerName: 'Lukáš Dlužník', loanAmount: '100000', repaymentDate: '2027-12-31' } }, { type: 'debt_acknowledgment', data: { creditorName: 'Marie Věřitelová', debtorName: 'Lukáš Dlužník', debtAmount: '50000' } }];
  assert.equal(new Set(types.map(({ type }) => type)).size, 14, 'test musí pokrýt všechny typy smluv');
  const cases = types.flatMap(({ type, data }) => (['cs', 'en', 'ua'] as const).filter((lang) => lang === 'cs' || hasExpatTranslationAnnex(type as ContractType, lang)).map((lang) => ({ id: `date-${type}-${lang}`, type, lang, data })));
  const ordered = '30. 12. 2026';
  const download = async (id: string, format: 'pdf' | 'docx') => {
    const response = await downloadPaid(new NextRequest(`https://www.smlouvahned.cz/api/contracts/download?session_id=cs_test_${id}&format=${format}`));
    assert.equal(response.status, 200, `${id} ${format}: stažení musí projít`);
    const file = Buffer.from(await response.arrayBuffer());
    const text = (format === 'pdf' ? await extractPdfText(file) : await docxBufferText(file)).replace(/\u00a0/g, ' ');
    return text.replace(/(Vygenerováno|Generováno)(:?\s*)\d+\. ?\d+\. ?\d{4}/g, '$1');
  };
  const downloadAll = () => Promise.all(cases.flatMap(({ id }) => (['pdf', 'docx'] as const).map((format) => download(id, format))));

  mock.timers.enable({ apis: ['Date'], now: new Date('2026-12-30T10:05:00Z') });
  try {
    for (const { id, type, lang, data } of cases) {
      const payload = { ...data, contractType: type, lang, annexLanguage: lang === 'cs' ? undefined : lang, contractDate: '' };
      await redis.set(`contract:draft:${id}`, { contractType: type, tier: 'complete', lang, payload, addOns: ['docx', 'bilingual_annex'], paid: true, createdAt: '2026-12-30T10:00:00.000Z', paidAt: '2026-12-30T10:01:00.000Z' });
    }
    // Vyplněné datum má přednost, i v rámečku na první straně.
    const gift = { donorName: 'Jan Novák', doneeName: 'Petr Svoboda', giftType: 'thing', contractType: 'gift', giftDate: '2026-12-20' };
    await redis.set('contract:draft:gift-dated', { contractType: 'gift', tier: 'basic', payload: gift, paid: true, createdAt: '2026-12-30T10:00:00.000Z' });

    // Doplněné datum nesmí do otisku, jinak by dřívější objednávky dostaly jiné ID.
    const undated = { ...gift, giftDate: '' } as unknown as StoredContractData;
    const idOf = async (orderedAt?: string) => (await extractPdfText(await renderContractPdf(undated, orderedAt))).match(/SH-\d{4}-[0-9A-F]{8}/)?.[0];
    assert.equal(await idOf('2026-06-01T10:00:00.000Z'), await idOf());

    const december = await downloadAll();
    for (const text of december) assert.ok(text.includes(ordered), 'dokument musí nést den objednávky');
    mock.timers.setTime(Date.parse('2027-01-05T10:00:00Z'));
    const january = await downloadAll();
    january.forEach((text, i) => assert.equal(text, december[i], `${cases[i >> 1].id} ${i % 2 ? 'DOCX' : 'PDF'}: kopie stažená v lednu se liší od podepsané`));

    const dated = await download('gift-dated', 'pdf');
    assert.equal(dated.match(/20\. 12\. 2026/g)?.length, 2, 'darovací smlouva: vyplněné datum v rámečku i v textu');
    assert.doesNotMatch(dated, /30\. 12\. 2026|5\. 1\. 2027/);
  } finally {
    mock.timers.reset();
  }
  return cases.length * 2;
}

async function main() {
  const [checks] = await Promise.all([longTextIsComplete(), loanScheduleMatches()]);
  fakeOrderStorage();
  await idKeepsOrderYear();
  const copies = await contractDateKeepsOrderDay();
  console.log(`document fidelity: ${checks} dlouhých textů a splátkový kalendář i rok v ID v pořádku, ${copies} pozdějších kopií beze změny`);
}
main().catch((error) => { console.error(error.message ?? error); process.exit(1); });
