import { cooperationIssues, repaymentIssues } from '@/lib/payment-issues';
import { z } from 'zod';
import { exceedsLeaseDepositLimit, isCashOverLimit, isValidMoney, parseCzkCents } from '@/lib/money';
import { missingPoaScope } from '@/lib/poa-scope';
import { DATE_ORDER_MESSAGE, isEndBeforeStart } from '@/lib/date-order';
import { getNonCompeteIssue } from '@/lib/non-compete';
import {
  getDppLegalIssues,
  getEmploymentLegalIssues,
  getLaborValidationMessage,
} from '@/lib/labor-law-validation';

export const CONTRACT_TYPES = [
  'lease', 'car_sale', 'gift', 'work_contract', 'loan', 'nda',
  'general_sale', 'employment', 'dpp', 'service', 'sublease',
  'power_of_attorney', 'debt_acknowledgment', 'cooperation',
] as const;

export type ContractType = (typeof CONTRACT_TYPES)[number];

const text = z.string().trim().min(1).max(20_000);
const shortText = z.string().trim().min(1).max(500);
const optionalText = z.string().max(20_000).optional();
/** Zákon č. 254/2004 Sb., § 4: nad 270 000 Kč jen bezhotovostně. */
const CASH_LIMIT_MESSAGE = 'Platba v hotovosti nad 270 000 Kč není možná. Zvolte bankovní převod.';
/**
 * Validates only — the original string is stored; normalizeMoneyFields() reads it
 * with the same parser at rendering, so the contract prints the accepted amount.
 */
const money = z.union([
  z.number().positive().finite(),
  z.string().trim().min(1).max(50).refine(isValidMoney, {
    message: 'Zadejte částku jako číslo, například 15000 nebo 15 000 Kč.',
  }),
]);
const optionalMoney = z.union([
  z.number().positive().finite(),
  z.string().max(50).refine((value) => !value.trim() || isValidMoney(value), {
    message: 'Zadejte částku jako číslo, například 15000 nebo 15 000 Kč.',
  }),
]).optional();
const optionalNumber = z.union([
  z.number().finite(),
  z.string().max(50).refine(
    (value) => !value.trim() || Number.isFinite(Number(value.trim().replace(',', '.'))),
    { message: 'Zadejte platné číslo.' },
  ),
]).optional();

const base = z.object({}).passthrough();
const role = {
  lease: z.enum(['tenant', 'landlord', 'unknown']).optional(),
  car: z.enum(['buyer', 'seller', 'unknown']).optional(),
  work: z.enum(['customer', 'contractor', 'unknown']).optional(),
  hr: z.enum(['employer', 'employee', 'unknown']).optional(),
  cooperation: z.enum(['client', 'supplier', 'freelancer', 'company', 'unknown']).optional(),
};

const schemas: Record<ContractType, z.ZodType<Record<string, unknown>>> = {
  lease: base.extend({
    partnerUserRole: role.lease,
    paymentDay: optionalNumber,
    landlordName: shortText,
    tenantName: shortText,
    flatAddress: text,
    rentAmount: money,
    startDate: shortText,
    duration: z.enum(['fixed', 'indefinite']).optional(),
    endDate: optionalText,
    utilityAmount: optionalNumber,
    depositAmount: optionalNumber,
  }).superRefine((data, ctx) => {
    if (data.duration === 'fixed' && !data.endDate?.trim()) {
      ctx.addIssue({ code: 'custom', path: ['endDate'], message: 'Datum konce je povinné pro dobu určitou.' });
    }
    if (data.duration === 'fixed' && isEndBeforeStart(data.startDate, data.endDate)) {
      ctx.addIssue({ code: 'custom', path: ['endDate'], message: DATE_ORDER_MESSAGE.cs });
    }
    const utilStr = String(data.utilityAmount ?? '').trim();
    if (utilStr && Number(utilStr.replace(',', '.')) < 0) {
      ctx.addIssue({ code: 'custom', path: ['utilityAmount'], message: 'Služby nemohou být záporné.' });
    }
    const depStr = String(data.depositAmount ?? '').trim();
    if (depStr && Number(depStr.replace(',', '.')) < 0) {
      ctx.addIssue({ code: 'custom', path: ['depositAmount'], message: 'Kauce nemůže být záporná.' });
    }
    if (exceedsLeaseDepositLimit(data.rentAmount, data.depositAmount)) {
      ctx.addIssue({ code: 'custom', path: ['depositAmount'], message: 'Kauce nesmí překročit trojnásobek měsíčního nájemného bez služeb (§ 2254 OZ).' });
    }
    const dayStr = String(data.paymentDay ?? '').trim();
    if (dayStr && (!/^\d+$/.test(dayStr) || Number(dayStr) < 5 || Number(dayStr) > 31)) {
      ctx.addIssue({ code: 'custom', path: ['paymentDay'], message: 'Den splatnosti nájemného musí být 5 až 31.' });
    }
  }),
  car_sale: base.extend({
    partnerUserRole: role.car,
    sellerName: shortText,
    buyerName: shortText,
    carMake: shortText,
    carVIN: shortText,
    priceAmount: money,
    paymentMethod: z.string().optional(),
  }).superRefine((data, ctx) => {
    if (data.paymentMethod === 'cash' && isCashOverLimit(data.priceAmount)) {
      ctx.addIssue({ code: 'custom', path: ['paymentMethod'], message: CASH_LIMIT_MESSAGE });
    }
  }),
  gift: base.extend({
    donorName: shortText,
    doneeName: shortText,
    giftType: z.enum(['money', 'car', 'property', 'thing']),
    amount: optionalText,
    carVIN: optionalText,
    thingDescription: optionalText,
    currency: z.string().optional(),
    transferMethod: z.string().optional(),
    withReservation: z.boolean().optional(),
    reservationDescription: optionalText,
  }).superRefine((data, ctx) => {
    if (data.giftType === 'property') {
      ctx.addIssue({ code: 'custom', path: ['giftType'], message: 'Generátor nepřijímá nové objednávky darovacích smluv pro nemovitosti.' });
      return;
    }
    const requiredByType = {
      money: ['amount', 'Darovaná částka'],
      car: ['carVIN', 'VIN vozidla'],
      thing: ['thingDescription', 'Popis darované věci'],
    } as const;
    const [field, label] = requiredByType[data.giftType];
    if (!data[field]?.trim()) ctx.addIssue({ code: 'custom', path: [field], message: `${label} je povinný údaj.` });
    if (data.giftType === 'money' && data.transferMethod === 'cash' && isCashOverLimit(data.amount, data.currency)) {
      ctx.addIssue({ code: 'custom', path: ['transferMethod'], message: CASH_LIMIT_MESSAGE });
    }
    if (data.withReservation && !data.reservationDescription?.trim()) {
      ctx.addIssue({ code: 'custom', path: ['reservationDescription'], message: 'Popis podmínky daru je povinný.' });
    }
  }),
  work_contract: base.extend({
    partnerUserRole: role.work,
    clientName: shortText,
    contractorName: shortText,
    workTitle: shortText,
    workDescription: text,
    priceAmount: money,
    paymentType: z.string().optional(),
    depositAmount: optionalText,
    warrantyMonths: optionalNumber,
  }).superRefine((data, ctx) => {
    const priceMoney = parseCzkCents(data.priceAmount, { numberInput: true });
    if (priceMoney === null) {
      ctx.addIssue({ code: 'custom', path: ['priceAmount'], message: 'Zadejte kladnou cenu s nejvýše dvěma desetinnými místy.' });
    }
    if (data.paymentType === 'with_deposit') {
      const depMoney = parseCzkCents(data.depositAmount, { numberInput: true });
      if (!depMoney) {
        ctx.addIssue({ code: 'custom', path: ['depositAmount'], message: 'Záloha musí být kladná částka.' });
      } else if (priceMoney && depMoney > priceMoney) {
        ctx.addIssue({ code: 'custom', path: ['depositAmount'], message: 'Záloha nesmí převyšovat celkovou cenu díla.' });
      }
    }
    const warRaw = String(data.warrantyMonths ?? '').trim();
    if (warRaw && Number(warRaw.replace(',', '.')) < 0) {
      ctx.addIssue({ code: 'custom', path: ['warrantyMonths'], message: 'Záruční doba nemůže být záporná.' });
    }
  }),
  loan: base.extend({
    lenderName: shortText,
    borrowerName: shortText,
    loanAmount: money,
    interestRate: optionalNumber,
    repaymentType: z.enum(['lump_sum', 'installments']).optional(),
    repaymentDate: optionalText,
    installmentCount: z.union([z.string(), z.number()]).optional(),
    installmentAmount: z.union([z.string(), z.number()]).optional(),
    securityType: z.string().optional(),
    guarantorName: optionalText,
    transferMethod: z.string().optional(),
  }).superRefine((data, ctx) => {
    if (data.transferMethod === 'cash' && isCashOverLimit(data.loanAmount)) {
      ctx.addIssue({ code: 'custom', path: ['transferMethod'], message: CASH_LIMIT_MESSAGE });
    }
    for (const issue of repaymentIssues(data, 'loan')) {
      ctx.addIssue({ code: 'custom', path: [issue.field], message: issue.message });
    }
    if (data.securityType === 'guarantee' && !data.guarantorName?.trim()) {
      ctx.addIssue({ code: 'custom', path: ['guarantorName'], message: 'Jméno ručitele je povinné.' });
    }
  }),
  nda: base.extend({
    disclosingName: shortText,
    receivingName: shortText,
    confidentialInfoDesc: text,
  }).superRefine((data, ctx) => {
    const issue = getNonCompeteIssue(data);
    if (issue) ctx.addIssue({ code: 'custom', path: [issue.field], message: issue.message });
  }),
  general_sale: base.extend({
    sellerName: shortText,
    buyerName: shortText,
    itemDescription: optionalText,
    price: money,
    currency: z.string().optional(),
    paymentMethod: z.string().optional(),
    itemType: z.string().optional(),
    carVIN: optionalText,
  }).superRefine((data, ctx) => {
    if (data.itemType !== 'car' && !data.itemDescription?.trim()) {
      ctx.addIssue({ code: 'custom', path: ['itemDescription'], message: 'Popis předmětu je povinný.' });
    }
    if (data.paymentMethod === 'cash' && isCashOverLimit(data.price, data.currency)) {
      ctx.addIssue({ code: 'custom', path: ['paymentMethod'], message: CASH_LIMIT_MESSAGE });
    }
    if (data.itemType === 'car' && !data.carVIN?.trim()) {
      ctx.addIssue({ code: 'custom', path: ['carVIN'], message: 'VIN vozidla je povinné.' });
    }
  }),
  employment: base.extend({
    partnerUserRole: role.hr,
    employerName: shortText,
    employeeName: shortText,
    jobTitle: shortText,
    workPlace: shortText,
    startDate: shortText,
    salaryType: z.enum(['monthly', 'hourly']).optional(),
    salary: optionalMoney,
    hourlyRate: optionalMoney,
    workHours: optionalNumber,
    breakMinutes: optionalNumber,
    vacationWeeks: optionalNumber,
    nonCompete: z.boolean().optional(),
    nonCompetePeriod: optionalNumber,
    noticePeriod: optionalNumber,
    trialPeriodMonths: optionalNumber,
    employmentType: z.enum(['fixed', 'indefinite']).optional(),
    endDate: optionalText,
    isManager: z.boolean().optional(),
  }).superRefine((data, ctx) => {
    const salaryType = data.salaryType === 'hourly'
      || (!String(data.salary ?? '').trim() && String(data.hourlyRate ?? '').trim())
      ? 'hourly'
      : 'monthly';
    const activePay = salaryType === 'hourly' ? data.hourlyRate : data.salary;
    if (!String(activePay ?? '').trim()) {
      ctx.addIssue({
        code: 'custom',
        path: [salaryType === 'hourly' ? 'hourlyRate' : 'salary'],
        message: salaryType === 'hourly' ? 'Hodinová sazba je povinná.' : 'Měsíční mzda je povinná.',
      });
    }
    if (data.employmentType === 'fixed' && !data.endDate?.trim()) {
      ctx.addIssue({ code: 'custom', path: ['endDate'], message: 'Datum konce je povinné pro dobu určitou.' });
    }
    for (const issue of getEmploymentLegalIssues(data)) {
      ctx.addIssue({
        code: 'custom',
        path: [issue.field],
        message: getLaborValidationMessage(issue, 'cs'),
      });
    }
  }),
  dpp: base.extend({
    partnerUserRole: role.hr,
    employerName: shortText,
    employeeName: shortText,
    taskDescription: text,
    workPlace: shortText,
    remunerationType: z.enum(['fixed', 'hourly']).optional(),
    hourlyRate: optionalMoney,
    totalRemuneration: optionalMoney,
    estimatedHours: optionalNumber,
    durationType: z.enum(['fixed', 'indefinite']).optional(),
    startDate: shortText,
    endDate: optionalText,
  }).superRefine((data, ctx) => {
    const remunerationType = data.remunerationType === 'hourly'
      || (!String(data.totalRemuneration ?? '').trim() && String(data.hourlyRate ?? '').trim())
      ? 'hourly'
      : 'fixed';
    const activePay = remunerationType === 'hourly' ? data.hourlyRate : data.totalRemuneration;
    if (!String(activePay ?? '').trim()) {
      ctx.addIssue({
        code: 'custom',
        path: [remunerationType === 'hourly' ? 'hourlyRate' : 'totalRemuneration'],
        message: remunerationType === 'hourly' ? 'Hodinová odměna je povinná.' : 'Celková odměna je povinná.',
      });
    }
    if (data.durationType === 'fixed' && !data.endDate?.trim()) {
      ctx.addIssue({
        code: 'custom',
        path: ['endDate'],
        message: 'Datum konce je povinné pro DPP na dobu určitou.',
      });
    }
    for (const issue of getDppLegalIssues(data)) {
      ctx.addIssue({
        code: 'custom',
        path: [issue.field],
        message: getLaborValidationMessage(issue, 'cs'),
      });
    }
  }),
  service: base.extend({
    providerName: shortText,
    clientName: shortText,
    serviceDescription: text,
    pricingType: z.enum(['hourly', 'monthly_flat', 'lump_sum']),
    hourlyRate: z.union([z.string(), z.number()]).optional(),
    monthlyFee: z.union([z.string(), z.number()]).optional(),
    totalPrice: z.union([z.string(), z.number()]).optional(),
    confidentialityPenalty: optionalMoney,
    durationType: z.string().optional(),
    startDate: optionalText,
    endDate: optionalText,
  }).superRefine((data, ctx) => {
    const field = data.pricingType === 'hourly' ? 'hourlyRate' : data.pricingType === 'monthly_flat' ? 'monthlyFee' : 'totalPrice';
    if (!isValidMoney(data[field])) {
      ctx.addIssue({ code: 'custom', path: [field], message: 'Doplňte cenu pro zvolený způsob odměňování.' });
    }
    if (data.durationType === 'fixed' && isEndBeforeStart(data.startDate, data.endDate)) {
      ctx.addIssue({ code: 'custom', path: ['endDate'], message: DATE_ORDER_MESSAGE.cs });
    }
  }),
  sublease: base.extend({
    landlordName: shortText,
    tenantName: shortText,
    flatAddress: text,
    rentAmount: money,
    startDate: shortText,
    duration: z.enum(['fixed', 'indefinite']).optional(),
    endDate: optionalText,
    utilityAmount: optionalNumber,
    depositAmount: optionalNumber,
  }).superRefine((data, ctx) => {
    if (data.duration === 'fixed' && !data.endDate?.trim()) {
      ctx.addIssue({ code: 'custom', path: ['endDate'], message: 'Datum konce je povinné pro dobu určitou.' });
    }
    if (data.duration === 'fixed' && isEndBeforeStart(data.startDate, data.endDate)) {
      ctx.addIssue({ code: 'custom', path: ['endDate'], message: DATE_ORDER_MESSAGE.cs });
    }
    const utilStr = String(data.utilityAmount ?? '').trim();
    if (utilStr && Number(utilStr.replace(',', '.')) < 0) {
      ctx.addIssue({ code: 'custom', path: ['utilityAmount'], message: 'Služby nemohou být záporné.' });
    }
    const depStr = String(data.depositAmount ?? '').trim();
    if (depStr && Number(depStr.replace(',', '.')) < 0) {
      ctx.addIssue({ code: 'custom', path: ['depositAmount'], message: 'Kauce nemůže být záporná.' });
    }
  }),
  power_of_attorney: base.extend({
    principalName: shortText,
    agentName: shortText,
    poaType: z.string().optional(),
    customScope: optionalText,
  }).superRefine((data, ctx) => {
    const field = missingPoaScope(data);
    if (field) {
      ctx.addIssue({ code: 'custom', path: [field], message: 'Upřesněte předmět zastoupení v plné moci.' });
    }
  }),
  debt_acknowledgment: base.extend({
    creditorName: shortText,
    debtorName: shortText,
    debtAmount: money,
    currency: z.enum(['Kč', 'EUR']).optional(),
    debtOrigin: z.enum(['loan', 'invoice', 'damage', 'other']),
    debtOriginCustom: optionalText,
    invoiceNumber: optionalText,
    repaymentType: z.enum(['lump_sum', 'installments']),
  }).superRefine((data, ctx) => {
    for (const issue of repaymentIssues(data, 'debt')) {
      ctx.addIssue({ code: 'custom', path: [issue.field], message: issue.message });
    }
  }),
  cooperation: base.extend({
    partnerUserRole: role.cooperation,
    partyAName: shortText,
    partyBName: shortText,
    cooperationScope: text,
    revenueModel: z.enum(['revenue_share', 'fixed_fee', 'custom']),
    durationType: z.string().optional(),
    startDate: optionalText,
    endDate: optionalText,
  }).superRefine((data, ctx) => {
    for (const issue of cooperationIssues(data)) {
      ctx.addIssue({ code: 'custom', path: [issue.field], message: issue.message });
    }
    if (data.durationType === 'fixed' && isEndBeforeStart(data.startDate, data.endDate)) {
      ctx.addIssue({ code: 'custom', path: ['endDate'], message: DATE_ORDER_MESSAGE.cs });
    }
  }),
};

export function validateContractPayload(contractType: ContractType, payload: unknown) {
  return schemas[contractType].safeParse(payload);
}
