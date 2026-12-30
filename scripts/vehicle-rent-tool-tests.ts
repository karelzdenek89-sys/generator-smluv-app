import assert from 'node:assert/strict';
import { validateContractPayload } from '@/lib/checkout-validation';
import { buildContractSections } from '@/lib/contracts';
import { carRiskWarnings } from '@/lib/i18n/expat-builder-risk';
import { exceedsLeaseDepositLimit, parseCzkCents } from '@/lib/money';
import { getPortalTool } from '@/lib/portal/tools';

const vehicle = {
  carVIN: 'ABC12345678901234', carMake: 'Škoda', sellerName: 'A', buyerName: 'B',
  sellerOP: '', buyerOP: '', sellerAddress: '', buyerAddress: '', handoverDate: '',
  handoverPlace: '', knownDefects: '', bankAccount: '', isPledged: false, isInLeasing: false,
  hasThirdPartyRights: false, odometerGuaranteed: false, buyerInspectedVehicle: false,
};
for (const [priceAmount, overLimit] of [['269999.99', false], ['270000', false], ['270000.01', true]] as const) {
  const cents = parseCzkCents(priceAmount, { numberInput: true });
  assert.notEqual(cents, null);
  for (const paymentMethod of ['cash', 'transfer']) {
    const data = { ...vehicle, priceAmount, paymentMethod };
    const blocked = paymentMethod === 'cash' && overLimit;
    for (const locale of ['cs', 'en', 'ua'] as const) {
      assert.equal(carRiskWarnings(locale, data, cents! / 100).checkoutBlocked, blocked);
    }
    assert.equal(validateContractPayload('car_sale', data).success, !blocked);
  }
}
for (const bad of ['15000.001', '1.234', '-1', '1e5', '999999999999999.99']) {
  assert.equal(parseCzkCents(bad, { numberInput: true }), null);
}
const lease = { landlordName: 'A', tenantName: 'B', flatAddress: 'Praha 2', startDate: '2027-01-01',
  duration: 'indefinite', rentAmount: '15000.25', utilityAmount: '123.15' };
for (const [depositAmount, overLimit] of [['0', false], ['45000.75', false], ['45000.76', true]] as const) {
  assert.equal(exceedsLeaseDepositLimit(lease.rentAmount, depositAmount), overLimit);
  assert.equal(validateContractPayload('lease', { ...lease, depositAmount }).success, !overLimit);
}
const sections = buildContractSections({ ...lease, contractType: 'lease', depositAmount: '45000.75', contractDate: '2027-01-01' });
assert.match(sections.flatMap(s => s.body).join(' '), /15\s*123,4(?:0)? Kč/);

function checklist(slug: string): string {
  const tool = getPortalTool(slug);
  assert.ok(tool?.kind === 'checklist');
  assert.match(tool.metaTitle, /2027/);
  const items = tool.sections.flatMap(section => section.items);
  assert.equal(new Set(items.map(item => item.key)).size, items.length);
  return [tool.answer, tool.legalNote, ...items.map(item => item.label)].join(' ');
}
const sale = checklist('checklist-prodeje-auta');
const transfer = checklist('prepis-vozidla-co-potrebuji');
for (const text of [sale, checklist('checklist-koupe-auta'), transfer]) {
  assert.match(text, /10 pracovních dnů od převodu vlastnictví/);
}
assert.match(sale, /10\. 7\. 2027.*10 000 EUR/);
assert.match(transfer, /800 Kč.*640 Kč.*20 %/);
assert.match(checklist('checklist-uzavreni-najmu'), /trojnásobek měsíčního nájemného bez služeb/);
assert.match(checklist('checklist-predani-bytu'), /běžné opotřebení/);
const end = checklist('checklist-ukonceni-najmu');
assert.match(end, /do dvou měsíců od doručení/);
assert.match(end, /4 měsíců po skončení zúčtovacího období.*4 měsíců od doručení vyúčtování/);
console.log('Vehicle and rent tools passed: six checklists, cash limits in three locales, deposit and monthly payment.');
