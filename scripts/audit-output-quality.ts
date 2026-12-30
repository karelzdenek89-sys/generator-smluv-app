/**
 * Output quality smoke for generated PDF and DOCX files.
 *
 * This is not a legal review. It catches product-quality regressions:
 * broken renderers, empty output, missing add-on appendices, mojibake,
 * undefined/null leaks, and DOCX files that are not structured documents.
 *
 * Run: tsx scripts/audit-output-quality.ts [--save-samples-2027]
 */
import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import pdfParse from 'pdf-parse/lib/pdf-parse.js';
import { renderContractPdf } from '../lib/pdf';
import { renderContractDocx } from '../lib/docx';
import { CONTRACT_TYPES, validateContractPayload } from '../lib/checkout-validation';
import { CURRENT_LEGAL_TEMPLATE_VERSION } from '../lib/legal-constants-2026';
import { CURRENT_LABOR_TERMS_VERSION } from '../lib/legal/labor-rates';
import { CURRENT_LOAN_SCHEDULE_VERSION } from '../lib/loan-schedule';
import { buildContractSections, type ContractType, type StoredContractData, type Tier } from '../lib/contracts';

const TIERS: Tier[] = ['basic', 'professional', 'complete'];

const FORBIDDEN_OUTPUT = [
  /\bundefined\b/i,
  /\bnull\b/i,
  /\bNaN\b/i,
  /\[object Object\]/i,
  /\bTODO\b|\bFIXME\b/i,
  /MĂ|ÄŤ|Ĺ™|Đ[^\s<]{1,4}/,
];

const TITLE_MARKERS: Record<ContractType, RegExp> = {
  lease: /nájemní smlouva/i,
  car_sale: /kupní smlouva na vozidlo/i,
  gift: /darovací smlouva/i,
  work_contract: /smlouva o dílo/i,
  loan: /smlouva o zápůjčce/i,
  nda: /smlouva o mlčenlivosti|nda/i,
  general_sale: /kupní smlouva/i,
  employment: /pracovní smlouva/i,
  dpp: /dohoda o provedení práce/i,
  service: /smlouva o poskytování služeb/i,
  sublease: /podnájemní smlouva/i,
  power_of_attorney: /plná moc/i,
  debt_acknowledgment: /uznání dluhu/i,
  cooperation: /smlouva o spolupráci/i,
};

function sample(type: ContractType): StoredContractData {
  // Synthetic parties and accounts. Keep the keys in sync with the checkout forms.
  const base = {
    contractType: type,
    legalTemplateVersion: CURRENT_LEGAL_TEMPLATE_VERSION,
    contractDate: '2027-01-15',
    disputeResolution: 'mediation',
  };
  const anna = { name: 'Anna Vzorová', id: '18. 4. 1981', address: 'Vzorová 24, 602 00 Brno' };
  const petr = { name: 'Petr Ukázka', id: '9. 3. 1994', address: 'Ukázková 12, 779 00 Olomouc' };
  const atelier = { name: 'Ateliér Vzor s.r.o.', ico: '12345678', address: 'Vzorová 36, 602 00 Brno' };
  const studio = { name: 'Studio Ukázka s.r.o.', ico: '87654321', address: 'Ukázková 33, 779 00 Olomouc' };
  const bankAccount = '1234567890/0100';
  const housing = {
    landlordName: anna.name, landlordId: anna.id, landlordAddress: anna.address,
    tenantName: petr.name, tenantId: petr.id, tenantAddress: petr.address,
    flatAddress: 'Ukázková 48, 602 00 Brno', flatLayout: '2+kk', flatUnitNumber: '12',
    flatArea: '56', cadastralArea: 'Veveří', floor: '3', maxOccupants: '2', startDate: '2027-02-01',
    duration: 'fixed', endDate: '2027-12-31', paymentDay: '5', bankAccount,
    handoverDate: '2027-02-01', keysCount: '2', equipmentList: 'Lednice, pračka, kuchyňská linka',
    knownDefects: 'Škrábanec na dveřích komory',
  };
  const sale = {
    sellerName: anna.name, sellerId: anna.id, sellerAddress: anna.address,
    buyerName: petr.name, buyerId: petr.id, buyerAddress: petr.address,
    handoverDate: '2027-01-22', handoverPlace: atelier.address,
  };
  const labor = {
    laborTermsVersion: CURRENT_LABOR_TERMS_VERSION,
    employerName: atelier.name, employerIco: atelier.ico, employerAddress: atelier.address,
    employeeName: petr.name, employeeBirth: '1994-03-09', employeeAddress: petr.address,
    workPlace: 'Brno', startDate: '2027-02-01',
  };

  switch (type) {
    case 'lease':
      return {
        ...base, ...housing, rentAmount: '18000', utilityAmount: '3500', depositAmount: '36000',
        utilitiesIncludedText: 'Voda, topení, úklid domu', waterMeter: '123', electricityMeter: '3210',
      };
    case 'car_sale':
      return {
        ...base, ...sale, carMake: 'Škoda', carModel: 'Octavia', carVIN: 'TMB12345678901234',
        carPlate: '1BZ 2345', carYear: '2019', carMileage: '120000', carColor: 'modrá',
        priceAmount: '250000', priceWords: 'dvě stě padesát tisíc korun českých',
        paymentMethod: 'transfer', paymentDueDays: '3', bankAccount, keysCount: '2',
        buyerInspectedVehicle: true, testDriveCompleted: true, knownDefects: 'Oděrka na levém blatníku',
      };
    case 'gift':
      return {
        ...base, giftDate: base.contractDate,
        donorName: anna.name, donorId: anna.id, donorAddress: anna.address,
        doneeName: petr.name, doneeId: petr.id, doneeAddress: petr.address,
        giftType: 'money', amount: '50000', currency: 'Kč', amountWords: 'padesát tisíc korun českých',
        transferMethod: 'transfer', bankAccount,
      };
    case 'work_contract':
      return {
        ...base, clientName: studio.name, clientRegNo: studio.ico, clientAddress: studio.address,
        contractorName: atelier.name, contractorRegNo: atelier.ico, contractorAddress: atelier.address,
        workTitle: 'Rekonstrukce koupelny', workDescription: 'Výměna obkladů a instalace sprchového koutu',
        workLocation: studio.address, materialBy: 'contractor', startDate: '2027-02-01', endDate: '2027-03-15',
        priceAmount: '120000', currency: 'Kč', paymentType: 'with_deposit', depositAmount: '30000',
        vatIncluded: true, bankAccount, variableSymbol: '2027001', warrantyMonths: '24', handoverProtocol: true,
      };
    case 'loan':
      return {
        ...base, loanScheduleVersion: CURRENT_LOAN_SCHEDULE_VERSION,
        lenderName: anna.name, lenderId: anna.id, lenderAddress: anna.address,
        borrowerName: petr.name, borrowerId: petr.id, borrowerAddress: petr.address,
        loanAmount: '100000', loanAmountWords: 'sto tisíc korun českých', transferMethod: 'cash',
        repaymentType: 'installments', installmentCount: '10', installmentAmount: '10000',
        firstPaymentDate: '2027-02-15', paymentDay: '15', interestRate: '6', interestPayment: 'end',
        bankAccount, securityType: 'guarantee', guarantorName: 'Eva Vzorová',
        guarantorId: '4. 6. 1987', guarantorAddress: 'Vzorová 23, 602 00 Brno',
      };
    case 'nda':
      return {
        ...base, ndaType: 'bilateral', disclosingName: atelier.name, disclosingId: atelier.ico,
        disclosingAddress: atelier.address, receivingName: studio.name, receivingId: studio.ico,
        receivingAddress: studio.address, confidentialInfoDesc: 'Technické výkresy a výrobní kalkulace',
        purposeOfDisclosure: 'Příprava společné nabídky', ndaDuration: '3 let',
        confidentialityAfterTermination: '5 let', penaltyAmount: '50000',
      };
    case 'general_sale':
      return {
        ...base, ...sale, itemType: 'electronics', itemDescription: 'Notebook Lenovo ThinkPad',
        serialNumber: 'VZOR-2027-123', itemCondition: 'Dobrý stav', knownDefects: 'Odřený kryt',
        price: '25000', currency: 'Kč', priceWords: 'dvacet pět tisíc korun českých', paymentMethod: 'cash',
      };
    case 'employment':
      return {
        ...base, ...labor, jobTitle: 'Vývojář aplikací', jobDescription: 'Vývoj a testování webové aplikace',
        salary: '60000', salaryType: 'monthly', employmentType: 'indefinite', payDay: '15',
        workHours: '40', breakMinutes: '30', vacationWeeks: '5', trialPeriodMonths: '3',
      };
    case 'dpp':
      return {
        ...base, ...labor, taskDescription: 'Digitalizace výkresů', taskDetails: 'Skenování 500 výkresů do PDF',
        estimatedHours: '80', remunerationType: 'fixed', totalRemuneration: '40000', paymentDays: '10',
        paymentAccount: bankAccount, durationType: 'fixed', endDate: '2027-02-26', toolsProvided: 'employer',
      };
    case 'service':
      return {
        ...base, providerName: atelier.name, providerIco: atelier.ico, providerAddress: atelier.address,
        clientName: studio.name, clientId: studio.ico, clientAddress: studio.address,
        serviceDescription: 'Správa firemního webu', serviceDetails: 'Zálohy a aktualizace redakčního systému',
        deliverables: 'Měsíční přehled údržby', pricingType: 'monthly_flat', monthlyFee: '15000',
        payDay: '15', durationType: 'indefinite', startDate: '2027-02-01', ipOwnership: 'client',
      };
    case 'sublease':
      return {
        ...base, ...housing, subleaseArea: '56', rentAmount: '15000', utilityAmount: '2500',
        depositAmount: '15000', mainLeaseDate: '2027-01-04', landlordConsent: 'yes', consentDate: '2027-01-11',
      };
    case 'power_of_attorney':
      return {
        ...base, principalName: anna.name, principalId: anna.id, principalAddress: anna.address,
        agentName: petr.name, agentId: petr.id, agentAddress: petr.address, poaType: 'general',
        customScope: 'Převzetí výpisu z živnostenského rejstříku u Magistrátu města Brna',
        validUntil: '2027-03-31', singleUse: true,
      };
    case 'debt_acknowledgment':
      return {
        ...base, creditorName: anna.name, creditorId: anna.id, creditorAddress: anna.address,
        debtorName: petr.name, debtorId: petr.id, debtorAddress: petr.address,
        debtAmount: '50000', currency: 'Kč', debtAmountWords: 'padesát tisíc korun českých',
        debtOrigin: 'loan', debtDate: '2027-01-04', repaymentType: 'lump_sum', repaymentDate: '2027-05-14',
        bankAccount, variableSymbol: '2027002',
      };
    case 'cooperation':
      return {
        ...base, partyAName: atelier.name, partyAId: atelier.ico, partyAAddress: atelier.address,
        partyBName: studio.name, partyBId: studio.ico, partyBAddress: studio.address,
        cooperationScope: 'Příprava produktového katalogu', cooperationGoal: 'Vydání katalogu pro rok 2027',
        partyAContribution: 'Grafická sazba', partyBContribution: 'Produktové fotografie',
        revenueModel: 'fixed_fee', fixedFee: '20000', ipSharing: 'joint',
        durationType: 'fixed', startDate: '2027-02-01', endDate: '2027-04-30',
      };
  }
}

function assertNoForbidden(text: string, label: string) {
  for (const re of FORBIDDEN_OUTPUT) {
    assert.doesNotMatch(text, re, `${label}: forbidden output artefact ${re}`);
  }
}

function docxXmlToText(xml: string): string {
  return xml
    .replace(/<w:tab\s*\/>/g, ' ')
    .replace(/<w:br\s*\/>/g, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&amp;/g, '&')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** PDF wraps words and uses a separate line for some appendix numbers. */
function assertRenderedSections(data: StoredContractData, text: string, label: string, isPdf: boolean) {
  const normalize = (value: string) => isPdf
    ? value.normalize('NFKC').replace(/\s+/g, '').toLowerCase()
    : value.replace(/\s+/g, ' ').trim();
  const comparable = normalize(text);
  const includes = (expected: string) => assert.ok(
    comparable.includes(normalize(expected)), `${label}: missing "${expected.slice(0, 110)}"`,
  );
  includes('15. 1. 2027');
  for (const section of buildContractSections(data)) {
    const title = isPdf
      ? section.title.replace(/^PŘÍLOHA Č\. \d+ – /, '').replace('PŘEDÁVACÍ PROTOKOL K NÁJEMNÍ SMLOUVĚ', 'PROTOKOL O PŘEDÁNÍ A PŘEVZETÍ BYTU')
      : section.title;
    includes(title);
    for (const paragraph of section.body) if (paragraph.trim()) includes(paragraph);
  }
  if (isPdf && data.annexLanguage === 'en') includes('Explanatory English Translation Annex');
  if (isPdf && data.tier === 'complete') {
    includes('PRŮVODNÍ POKYNY');
    includes('KONTROLNÍ SEZNAM');
  }
  if (data.contractType === 'loan' && data.tier === 'complete') {
    includes('POTVRZENÍ O PŘEDÁNÍ PENĚŽNÍCH PROSTŘEDKŮ');
    includes('SPLÁTKOVÝ KALENDÁŘ');
    // 10 × 10 000 Kč, 6 % p.a. deferred: 500 + 450 + ... + 50 Kč at maturity.
    includes('15. 11. 2027');
    includes('12 750');
    includes('102 750');
  }
  if (data.contractType === 'dpp' && data.tier !== 'basic') includes('Počet odpracovaných hodin');
  if (data.contractType === 'service') includes('15 000 Kč');
  if (data.contractType === 'cooperation') includes('20 000 Kč');
  if (data.contractType === 'debt_acknowledgment') {
    includes('4. 1. 2027');
    includes('14. 5. 2027');
  }
}

async function auditPdf(data: StoredContractData, label: string) {
  const pdf = await renderContractPdf(data, '2027-01-15T12:00:00Z');
  assert.ok(pdf.subarray(0, 5).toString('ascii') === '%PDF-', `${label}: invalid PDF header`);
  assert.ok(pdf.subarray(Math.max(0, pdf.length - 64)).toString('latin1').includes('%%EOF'), `${label}: missing EOF`);
  assert.ok(pdf.length > 25_000, `${label}: suspiciously small PDF (${pdf.length} B)`);

  const parsed = await pdfParse(pdf);
  assert.ok(parsed.numpages && parsed.numpages >= 1, `${label}: no pages`);

  const text = parsed.text;
  assert.ok(text.length > 600, `${label}: extracted PDF text too short`);
  assert.match(text, TITLE_MARKERS[data.contractType], `${label}: missing document title marker`);
  assertNoForbidden(text, label);
  for (const match of text.matchAll(/str\.\s+(\d+)/gi)) {
    const referencedPage = Number(match[1]);
    assert.ok(
      referencedPage >= 1 && referencedPage <= parsed.numpages,
      `${label}: table of contents references nonexistent page ${referencedPage}/${parsed.numpages}`,
    );
  }
  assertRenderedSections(data, text, label, true);
  return { buffer: pdf, bytes: pdf.length, pages: parsed.numpages };
}

async function auditDocx(data: StoredContractData, label: string) {
  const docx = await renderContractDocx(data, '2027-01-15T12:00:00Z');
  assert.ok(docx.length > 7_000, `${label}: suspiciously small DOCX (${docx.length} B)`);

  const mod = await import('jszip');
  const JSZip = mod.default;
  const zip = await JSZip.loadAsync(docx);
  const documentXml = await zip.file('word/document.xml')?.async('string');
  assert.ok(documentXml, `${label}: missing word/document.xml`);
  assert.match(documentXml, /<w:tbl>/, `${label}: DOCX should contain structured tables`);
  assert.match(documentXml, /SmlouvaHned\.cz/, `${label}: missing generator footer/notice`);

  const text = docxXmlToText(documentXml);
  assert.match(text, TITLE_MARKERS[data.contractType], `${label}: missing DOCX title marker`);
  assertNoForbidden(text, label);

  assertRenderedSections(data, text, label, false);
  return { buffer: docx, bytes: docx.length };
}

const ARTICLE_NUMBERS = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI'];
/** Volby, které přidávají nebo vypouštějí celé články. */
const ARTICLE_TOGGLES: ReadonlyArray<Record<string, unknown>> = [
  {},
  { nonCompete: true, nonCompeteScope: 'vývoj softwaru' },
  { nonSolicitation: true },
  { ipOwnership: 'split' },
  { securityType: 'none' },
  { interestRate: '0' },
];

/** Číslování článků musí jít po sobě i tehdy, když se nepovinný článek netiskne. */
function assertConsecutiveArticles(data: StoredContractData, label: string) {
  const numbers = buildContractSections(data)
    .map((section) => section.title.match(/^([IVX]+)\. /)?.[1])
    .filter((value): value is string => Boolean(value));
  assert.deepEqual(numbers, ARTICLE_NUMBERS.slice(0, numbers.length), `${label}: article numbering has a gap`);
}

async function main() {
  const rows: string[] = [];
  const output = process.argv.includes('--save-samples-2027') ? join(process.cwd(), 'tmp', 'samples-2027') : null;
  if (output) await mkdir(output, { recursive: true });

  for (const contractType of CONTRACT_TYPES) {
    const input = sample(contractType);
    const result = validateContractPayload(contractType, input);
    assert.ok(result.success, `${contractType}: invalid checkout data ${result.error?.message}`);
    for (const tier of TIERS) {
      for (const toggle of ARTICLE_TOGGLES) {
        assertConsecutiveArticles({ ...input, ...toggle, tier } as StoredContractData, `${contractType}/${tier}/${JSON.stringify(toggle)}`);
      }
      const data = { ...input, tier };
      const pdf = await auditPdf(data, `${contractType}/${tier}/pdf`);
      rows.push(`PDF  ${contractType.padEnd(20)} ${tier.padEnd(12)} ${String(pdf.pages).padStart(2)} pages ${(pdf.bytes / 1024).toFixed(1).padStart(6)} KB`);
      const docx = await auditDocx(data, `${contractType}/${tier}/docx`);
      rows.push(`DOCX ${contractType.padEnd(20)} ${tier.padEnd(12)} ${(docx.bytes / 1024).toFixed(1).padStart(9)} KB`);
      if (output) {
        const path = join(output, `${contractType}-${tier}`);
        await writeFile(`${path}.pdf`, pdf.buffer);
        await writeFile(`${path}.docx`, docx.buffer);
      }
    }
  }

  const leaseHandover = await auditPdf({ ...sample('lease'), addOns: ['handover_protocol'] }, 'lease/handover-addon/pdf');
  const carHandover = await auditPdf({ ...sample('car_sale'), addOns: ['handover_protocol'] }, 'car_sale/handover-addon/pdf');
  for (const type of ['lease', 'car_sale'] as const) {
    await auditDocx({ ...sample(type), addOns: ['handover_protocol'] }, `${type}/handover-addon/docx`);
  }
  const leaseAnnex = await auditPdf({ ...sample('lease'), lang: 'cs', annexLanguage: 'en', addOns: ['bilingual_annex'] }, 'lease/bilingual-addon/pdf');
  rows.push(`ADD  ${'lease handover'.padEnd(20)} ${String(leaseHandover.pages).padStart(2)} pages`);
  rows.push(`ADD  ${'car handover'.padEnd(20)} ${String(carHandover.pages).padStart(2)} pages`);
  rows.push(`ADD  ${'lease bilingual'.padEnd(20)} ${String(leaseAnnex.pages).padStart(2)} pages`);

  console.log('\nOutput quality audit passed\n');
  for (const row of rows) console.log(row);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
