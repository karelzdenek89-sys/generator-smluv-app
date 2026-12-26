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
import { type ContractType, type StoredContractData } from '../lib/contracts';
import { renderContractDocx } from '../lib/docx';
import { buildLoanSchedule, LEGACY_LOAN_SCHEDULE_VERSION } from '../lib/loan-schedule';
import { renderContractPdf } from '../lib/pdf';
import { extractPdfText } from '../lib/pdf-text';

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

async function docxText(data: StoredContractData): Promise<string> {
  const { default: JSZip } = await import('jszip');
  const zip = await JSZip.loadAsync(await renderContractDocx(data));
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

async function main() {
  const [checks] = await Promise.all([longTextIsComplete(), loanScheduleMatches()]);
  console.log(`document fidelity: ${checks} dlouhých textů a splátkový kalendář v pořádku`);
}
main().catch((error) => { console.error(error.message ?? error); process.exit(1); });
