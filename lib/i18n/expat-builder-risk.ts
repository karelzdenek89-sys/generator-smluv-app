import type { AppLocale } from '@/lib/locale';
import { isCashOverLimit, parseMoney } from '@/lib/money';
import {
  getDppLegalIssues,
  getEmploymentLegalIssues,
  getLaborValidationMessage,
} from '@/lib/labor-law-validation';

export type RiskLevel = 'high' | 'medium' | 'low';
export type RiskWarning = {
  text: string;
  level: RiskLevel;
  blocking?: boolean;
  /** Pole, u kterého se má blokující chyba ukázat. */
  field?: string;
};

function loc(locale: AppLocale): 'cs' | 'en' | 'ua' {
  return locale === 'en' || locale === 'ua' ? locale : 'cs';
}

export function employmentRiskWarnings(
  locale: AppLocale,
  form: {
    employerIco: string;
    jobTitle: string;
    workPlace: string;
    startDate: string;
    salary: string;
    salaryType: string;
    hourlyRate: string;
    workHours: string;
    breakMinutes: string;
    vacationWeeks: string;
    nonCompete: boolean;
    nonCompetePeriod: string;
    tier: string;
    noticePeriod: string;
    employmentType: string;
    endDate: string;
    trialPeriodMonths: string;
    isManager: boolean;
  },
): RiskWarning[] {
  const L = loc(locale);
  const m = {
    cs: {
      ico: 'Doporučujeme doplnit IČO zaměstnavatele.',
      job: 'Druh práce (pozice) je povinná náležitost § 34 ZP.',
      place: 'Místo výkonu práce je povinná náležitost § 34 ZP.',
      start: 'Den nástupu je povinná náležitost § 34 ZP.',
      pay: 'Doporučujeme doplnit mzdu — zaměstnanec ji musí znát.',
      end: 'Doplňte datum konce pro smlouvu na dobu určitou.',
    },
    en: {
      ico: 'We recommend adding the employer’s company ID (IČO).',
      job: 'Job type/position is a mandatory element under Czech Labour Code § 34.',
      place: 'Place of work is mandatory under § 34.',
      start: 'Start date is mandatory under § 34.',
      pay: 'We recommend stating salary — the employee must know it.',
      end: 'Add the end date for a fixed-term contract.',
    },
    ua: {
      ico: 'Рекомендуємо вказати IČO роботодавця.',
      job: 'Вид роботи (посада) — обов’язкова вимога § 34 трудового кодексу ЧР.',
      place: 'Місце виконання — обов’язкова вимога § 34.',
      start: 'День виходу на роботу — обов’язкова вимога § 34.',
      pay: 'Рекомендуємо вказати зарплату — працівник має її знати.',
      end: 'Додайте дату закінчення для строкового договору.',
    },
  }[L];
  const warnings: RiskWarning[] = [];
  if (!form.employerIco) warnings.push({ text: m.ico, level: 'high' });
  if (!form.jobTitle) warnings.push({ text: m.job, level: 'high' });
  if (!form.workPlace) warnings.push({ text: m.place, level: 'high' });
  if (!form.startDate) warnings.push({ text: m.start, level: 'high' });
  const activePay = form.salaryType === 'hourly' ? form.hourlyRate : form.salary;
  if (!activePay) warnings.push({ text: m.pay, level: 'medium' });
  if (form.employmentType === 'fixed' && !form.endDate) warnings.push({ text: m.end, level: 'high' });
  for (const issue of getEmploymentLegalIssues(form)) {
    warnings.push({
      text: getLaborValidationMessage(issue, L),
      level: 'high',
      blocking: true,
      field: issue.field,
    });
  }
  return warnings;
}

export function employmentValidationFields(locale: AppLocale): Record<string, string> {
  const L = loc(locale);
  const t = {
    cs: {
      employerName: 'název / jméno zaměstnavatele',
      employeeName: 'jméno zaměstnance',
      jobTitle: 'druh práce',
      workPlace: 'místo výkonu práce',
      startDate: 'den nástupu do práce',
      salary: 'výše mzdy nebo hodinové sazby',
    },
    en: {
      employerName: 'employer name',
      employeeName: 'employee name',
      jobTitle: 'job type',
      workPlace: 'place of work',
      startDate: 'start date',
      salary: 'salary or hourly rate',
    },
    ua: {
      employerName: 'назва роботодавця',
      employeeName: "ім'я працівника",
      jobTitle: 'вид роботи',
      workPlace: 'місце виконання',
      startDate: 'день виходу на роботу',
      salary: 'зарплата або погодинна ставка',
    },
  }[L];
  return t;
}

export function dppRiskWarnings(
  locale: AppLocale,
  form: {
    taskDescription: string;
    estimatedHours: string;
    remunerationType: string;
    totalRemuneration: string;
    hourlyRate: string;
    durationType: string;
    startDate: string;
    endDate: string;
  },
): RiskWarning[] {
  const L = loc(locale);
  const m = {
    cs: {
      task: 'Popis pracovního úkolu je povinný.',
      hours: 'Doplňte počet hodin — limit je 300 hod./rok u jednoho zaměstnavatele.',
      over: 'Počet hodin překračuje zákonný limit 300 hod./rok (§ 75 ZP)!',
      pay: 'Doporučujeme doplnit odměnu.',
    },
    en: {
      task: 'Task description is required.',
      hours: 'Add estimated hours — limit is 300 hours/year per employer.',
      over: 'Hours exceed the statutory 300 hours/year cap (§ 75)!',
      pay: 'We recommend stating remuneration.',
    },
    ua: {
      task: 'Опис завдання обов’язковий.',
      hours: 'Додайте години — ліміт 300 год/рік у одного роботодавця.',
      over: 'Перевищено ліміт 300 год/рік (§ 75)!',
      pay: 'Рекомендуємо вказати винагороду.',
    },
  }[L];
  const warnings: RiskWarning[] = [];
  if (!form.taskDescription) warnings.push({ text: m.task, level: 'high' });
  const hoursTrimmed = String(form.estimatedHours ?? '').trim();
  const parsedHours = Number(hoursTrimmed.replace(',', '.'));
  if (hoursTrimmed !== '' && (!Number.isFinite(parsedHours) || parsedHours <= 0)) {
    warnings.push({
      text:
        L === 'en'
          ? 'Estimated hours must be greater than 0 (max. 300 hours/year).'
          : L === 'ua'
            ? 'Кількість годин має бути більшою за 0 (макс. 300 год/рік).'
            : 'Rozsah hodin u DPP musí být kladné číslo (1 až 300 hodin ročně).',
      level: 'high',
    });
  } else if (!hoursTrimmed && form.remunerationType !== 'fixed') {
    warnings.push({ text: m.hours, level: 'medium' });
  }
  const activePay = form.remunerationType === 'hourly' ? form.hourlyRate : form.totalRemuneration;
  const activePayTrimmed = String(activePay ?? '').trim();
  if (!activePayTrimmed) {
    warnings.push({ text: m.pay, level: 'medium' });
  } else if (!parseMoney(activePayTrimmed)) {
    warnings.push({
      text:
        L === 'en'
          ? 'Enter a positive amount for the remuneration.'
          : L === 'ua'
            ? 'Вкажіть додатну суму винагороди.'
            : 'Zadejte kladnou částku odměny.',
      level: 'high',
    });
  }
  for (const issue of getDppLegalIssues(form)) {
    warnings.push({
      text: getLaborValidationMessage(issue, L),
      level: 'high',
      blocking: true,
      field: issue.field,
    });
  }
  return warnings;
}

export function dppValidationFields(locale: AppLocale): Record<string, string> {
  const L = loc(locale);
  return {
    cs: {
      employerName: 'zaměstnavatel',
      employeeName: 'zaměstnanec',
      taskDescription: 'popis úkolu',
      workPlace: 'místo výkonu práce',
      remuneration: 'výše odměny',
      startDate: 'datum začátku DPP',
      endDate: 'datum konce DPP',
    },
    en: {
      employerName: 'employer',
      employeeName: 'worker',
      taskDescription: 'task description',
      workPlace: 'place of work',
      remuneration: 'remuneration',
      startDate: 'DPP start date',
      endDate: 'DPP end date',
    },
    ua: {
      employerName: 'роботодавець',
      employeeName: 'працівник',
      taskDescription: 'опис завдання',
      workPlace: 'місце виконання роботи',
      remuneration: 'розмір винагороди',
      startDate: 'дата початку DPP',
      endDate: 'дата закінчення DPP',
    },
  }[L];
}

export function subleaseRiskWarnings(
  locale: AppLocale,
  form: {
    landlordId: string;
    tenantId: string;
    landlordConsent: string;
    consentDate: string;
    duration: string;
    endDate: string;
    depositAmount: string;
    rentAmount: string;
    allowAirbnb: boolean;
    flatUnitNumber: string;
    cadastralArea: string;
  },
): RiskWarning[] {
  const L = loc(locale);
  const m = {
    cs: {
      id: 'Doplňte rodná čísla / data narození smluvních stran. Zvýšíte tím vymahatelnost smlouvy.',
      consent: 'Pokud nájemce v bytě sám trvale nebydlí, je podnájem bez souhlasu pronajímatele hrubým porušením povinnosti (§ 2275 a § 2276 OZ) a může vést k výpovědi nájmu.',
      consentDate: 'Doplňte datum souhlasu pronajímatele k podnájmu.',
      end: 'U doby určité doplňte datum konce podnájmu.',
      deposit: 'Doporučená doplnění: Kauce by měla být alespoň v rozsahu měsíčního nájemného.',
      airbnb: 'Povolení dalšího podnájmu / Airbnb je rizikové a může porušovat podmínky hlavní nájemní smlouvy.',
      unit: 'Doplňte identifikaci bytu (číslo jednotky / katastrální území).',
    },
    en: {
      id: 'Add birth numbers / dates of birth for both parties — improves enforceability.',
      consent: 'If the tenant does not live in the flat permanently, subletting without the landlord’s consent is a gross breach of duty (§ 2275 and § 2276 of the Civil Code) and may lead to termination of the lease.',
      consentDate: 'Add the date of the landlord’s consent to sublease.',
      end: 'For a fixed term, add the sublease end date.',
      deposit: 'Recommended: deposit should be at least one month’s rent.',
      airbnb: 'Allowing further subletting / short-term rental may breach the main lease.',
      unit: 'Add flat unit identification (unit no. / cadastral area).',
    },
    ua: {
      id: 'Додайте ідентифікаційні дані сторін — підвищує виконуваність договору.',
      consent: 'Якщо наймач сам постійно не проживає в квартирі, піднайм без згоди орендодавця є грубим порушенням обов’язку (§ 2275 і § 2276 ЦК) і може призвести до розірвання договору оренди.',
      consentDate: 'Додайте дату згоди орендодавця на піднайм.',
      end: 'Для строкового піднайму додайте дату закінчення.',
      deposit: 'Рекомендовано: застава не менше місячної оренди.',
      airbnb: 'Дозвіл на Airbnb / повторний піднайм може порушувати основний договір.',
      unit: 'Додайте ідентифікацію квартири (номер одиниці / кадастр).',
    },
  }[L];
  const warnings: RiskWarning[] = [];
  if (!form.landlordId || !form.tenantId) warnings.push({ text: m.id, level: 'high' });
  if (form.landlordConsent === 'no') warnings.push({ text: m.consent, level: 'high' });
  if (form.landlordConsent === 'yes' && !form.consentDate) warnings.push({ text: m.consentDate, level: 'medium' });
  if (form.duration === 'fixed' && !form.endDate) warnings.push({ text: m.end, level: 'high' });
  if (form.depositAmount && Number(form.depositAmount) < Number(form.rentAmount)) {
    warnings.push({ text: m.deposit, level: 'medium' });
  }
  if (form.allowAirbnb) warnings.push({ text: m.airbnb, level: 'high' });
  if (!form.flatUnitNumber?.trim() || !form.cadastralArea?.trim()) {
    warnings.push({ text: m.unit, level: 'medium' });
  }
  return warnings;
}

export function subleaseValidationFields(locale: AppLocale): Record<string, string> {
  const L = loc(locale);
  return {
    cs: {
      landlordName: 'nájemce (podnajímatel)',
      tenantName: 'podnájemce',
      flatAddress: 'adresa bytu',
      rentAmount: 'výše podnájemného',
    },
    en: {
      landlordName: 'sublessor (main tenant)',
      tenantName: 'subtenant',
      flatAddress: 'flat address',
      rentAmount: 'sublease rent',
    },
    ua: {
      landlordName: 'піднаймодавець',
      tenantName: 'піднаймач',
      flatAddress: 'адреса квартири',
      rentAmount: 'плата за піднайм',
    },
  }[L];
}

export function poaRiskWarnings(
  locale: AppLocale,
  form: {
    principalName: string;
    principalId: string;
    agentName: string;
    agentId: string;
    poaType: string;
    customScope: string;
    validUntil: string;
    singleUse: boolean;
    needsNotarized: boolean;
  },
): RiskWarning[] {
  const L = loc(locale);
  const m = {
    cs: {
      principal: 'Doplňte identifikaci zmocnitele.',
      agent: 'Doplňte identifikaci zmocněnce.',
      scope: 'Doplňte rozsah zmocnění.',
      validity: 'Platnost plné moci není omezena (platí do odvolání).',
      notary: 'Pro nemovitosti a firmy doporučujeme úředně ověřený podpis (ověřená plná moc).',
    },
    en: {
      principal: 'Add principal identification.',
      agent: 'Add agent identification.',
      scope: 'Add the scope of authority.',
      validity: 'Validity is not limited (until revoked).',
      notary: 'For real estate and companies, an officially certified signature is often required (e.g. at Czech POINT, a municipal office or a notary).',
    },
    ua: {
      principal: 'Додайте дані довірителя.',
      agent: 'Додайте дані повіреного.',
      scope: 'Додайте обсяг повноважень.',
      validity: 'Строк дії не обмежено (до відкликання).',
      notary: 'Для нерухомості та компаній часто потрібен офіційно засвідчений підпис (наприклад, у Czech POINT, в муніципалітеті або в нотаріуса).',
    },
  }[L];
  const warnings: RiskWarning[] = [];
  if (!form.principalName || !form.principalId) warnings.push({ text: m.principal, level: 'high' });
  if (!form.agentName || !form.agentId) warnings.push({ text: m.agent, level: 'high' });
  if (form.poaType === 'general' && !form.customScope) warnings.push({ text: m.scope, level: 'high' });
  if (!form.validUntil && !form.singleUse) warnings.push({ text: m.validity, level: 'low' });
  if (form.needsNotarized) warnings.push({ text: m.notary, level: 'medium' });
  return warnings;
}

export function poaValidationFields(locale: AppLocale): Record<string, string> {
  const L = loc(locale);
  return {
    cs: {
      principalName: 'jméno zmocnitele', agentName: 'jméno zmocněnce', customScope: 'rozsah plné moci',
      propertyAddress: 'označení nemovitosti', courtName: 'název soudu nebo spisová značka', companyName: 'název firmy nebo IČO',
    },
    en: {
      principalName: 'principal name', agentName: 'agent name', customScope: 'scope of authority',
      propertyAddress: 'property identification', courtName: 'court name or case number', companyName: 'company name or registration number',
    },
    ua: {
      principalName: "ім'я довірителя", agentName: "ім'я повіреного", customScope: 'обсяг повноважень',
      propertyAddress: 'опис нерухомості', courtName: 'назва суду або номер справи', companyName: 'назва компанії або IČO',
    },
  }[L];
}

export function carRiskWarnings(
  locale: AppLocale,
  form: {
    carVIN: string;
    sellerOP: string;
    buyerOP: string;
    sellerAddress: string;
    buyerAddress: string;
    handoverDate: string;
    handoverPlace: string;
    knownDefects: string;
    paymentMethod: string;
    bankAccount: string;
    isPledged: boolean;
    isInLeasing: boolean;
    hasThirdPartyRights: boolean;
    odometerGuaranteed: boolean;
    buyerInspectedVehicle: boolean;
  },
  priceNumber: number,
): { warnings: RiskWarning[]; checkoutBlocked: boolean } {
  const L = loc(locale);
  const m = {
    cs: {
      vin: 'Doporučujeme doplnit správný VIN (17 znaků) pro jednoznačnou identifikaci vozidla.',
      id: 'Doporučujeme doplnit přesnou identifikaci obou stran — OP a adresy.',
      handover: 'Doporučujeme doplnit datum a místo předání vozidla.',
      defects: 'Doporučujeme doplnit popis známých vad. Detailní popis chrání obě strany.',
      bank: 'Doplňte číslo bankovního účtu prodávajícího pro bankovní převod.',
      cash: 'Hotovostní platba nad 270 000 Kč není možná. Změňte způsob úhrady na bankovní převod.',
      legal: 'Doporučujeme doplnit detaily právního omezení nebo práv třetích osob.',
      odometer: 'Doporučujeme doplnit garanci stavu tachometru pro přesnější zachycení stavu vozidla.',
      inspect: 'Doporučujeme potvrdit, že se kupující seznámil s technickým stavem vozidla.',
    },
    en: {
      vin: 'Add a valid 17-character VIN for clear vehicle identification.',
      id: 'Add full identification for both parties — ID card and addresses.',
      handover: 'Add handover date and place.',
      defects: 'Describe known defects — protects both parties.',
      bank: 'Add the seller’s bank account for bank transfer.',
      cash: 'Cash payment over CZK 270,000 is not allowed. Use bank transfer.',
      legal: 'Add details of legal encumbrances or third-party rights.',
      odometer: 'Consider confirming odometer accuracy.',
      inspect: 'Confirm the buyer inspected the vehicle.',
    },
    ua: {
      vin: 'Додайте коректний VIN (17 символів) для ідентифікації авто.',
      id: 'Додайте повну ідентифікацію сторін — документ і адреси.',
      handover: 'Додайте дату та місце передачі авто.',
      defects: 'Опишіть відомі вади — захищає обидві сторони.',
      bank: 'Додайте банківський рахунок продавця для переказу.',
      cash: 'Готівка понад 270 000 Kč заборонена. Оберіть банківський переказ.',
      legal: 'Додайте деталі обтяжень або прав третіх осіб.',
      odometer: 'Рекомендуємо підтвердити показання одометра.',
      inspect: 'Підтвердіть, що покупець оглянув авто.',
    },
  }[L];
  const warnings: RiskWarning[] = [];
  if (!form.carVIN || form.carVIN.trim().length !== 17) warnings.push({ text: m.vin, level: 'high' });
  if (!form.sellerOP || !form.buyerOP || !form.sellerAddress || !form.buyerAddress) {
    warnings.push({ text: m.id, level: 'low' });
  }
  if (!form.handoverDate || !form.handoverPlace) warnings.push({ text: m.handover, level: 'medium' });
  if (!form.knownDefects.trim()) warnings.push({ text: m.defects, level: 'high' });
  if (form.paymentMethod === 'transfer' && !form.bankAccount.trim()) {
    warnings.push({ text: m.bank, level: 'high' });
  }
  const checkoutBlocked = form.paymentMethod === 'cash' && isCashOverLimit(priceNumber);
  if (checkoutBlocked) {
    warnings.push({ text: m.cash, level: 'high' });
  }
  if (form.isPledged || form.isInLeasing || form.hasThirdPartyRights) {
    warnings.push({ text: m.legal, level: 'high' });
  }
  if (!form.odometerGuaranteed) warnings.push({ text: m.odometer, level: 'medium' });
  if (!form.buyerInspectedVehicle) warnings.push({ text: m.inspect, level: 'low' });
  return {
    warnings,
    checkoutBlocked,
  };
}

export function carValidationFields(locale: AppLocale): Record<string, string> {
  const L = loc(locale);
  return {
    cs: {
      sellerName: 'jméno prodávajícího',
      buyerName: 'jméno kupujícího',
      carMake: 'značka vozidla',
      carVIN: 'VIN kód',
      priceAmount: 'kupní cena',
    },
    en: {
      sellerName: 'seller name',
      buyerName: 'buyer name',
      carMake: 'vehicle make',
      carVIN: 'VIN',
      priceAmount: 'purchase price',
    },
    ua: {
      sellerName: "ім'я продавця",
      buyerName: "ім'я покупця",
      carMake: 'марка авто',
      carVIN: 'VIN',
      priceAmount: 'ціна',
    },
  }[L];
}
