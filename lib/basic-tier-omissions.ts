import type { AppLocale } from '@/lib/locale';

/**
 * Údaje, které formulář sbírá, ale základní dokument je do textu nepřebírá —
 * obsahuje je jen rozšířený. Kupující to musí vidět před platbou.
 * Úplnost hlídá scripts/basic-tier-omissions-tests.ts proti lib/contracts.ts.
 */
type Omission = {
  fields: readonly string[];
  label: Record<AppLocale, string>;
  /** Vlastní podmínka tam, kde nestačí neprázdné pole. */
  when?: (data: Record<string, unknown>) => boolean;
};

const cs = (label: string): Record<AppLocale, string> => ({ cs: label, en: label, ua: label });
const NON_COMPETE: Record<AppLocale, string> = {
  cs: 'zákaz konkurence',
  en: 'non-competition clause',
  ua: 'заборона конкуренції',
};
const PENALTIES: Record<AppLocale, string> = {
  cs: 'smluvní pokuty',
  en: 'contractual penalties',
  ua: 'договірні штрафи',
};

export const BASIC_TIER_OMISSIONS: Record<string, readonly Omission[]> = {
  lease: [
    {
      fields: ['includeInflationIndexation'],
      label: { cs: 'inflační doložka', en: 'inflation indexation', ua: 'індексація за інфляцією' },
    },
  ],
  car_sale: [
    {
      fields: ['carColor', 'fuelType', 'engineCapacity', 'powerKW', 'techCardNumber'],
      label: { cs: 'technické údaje vozidla', en: 'technical details of the vehicle', ua: 'технічні дані автомобіля' },
    },
    {
      fields: ['stkValidUntil', 'emissionsValidUntil'],
      label: { cs: 'platnost STK a emisí', en: 'validity of the STK and emissions tests', ua: 'строк дії STK та перевірки викидів' },
    },
    {
      fields: ['previousOwnersCount', 'vehicleOrigin', 'serviceHistory', 'accidentHistory'],
      label: { cs: 'původ a historie vozidla', en: 'origin and history of the vehicle', ua: 'походження та історія автомобіля' },
    },
    {
      fields: ['keysCount', 'tiresInfo', 'documentsIncluded', 'equipmentIncluded'],
      label: {
        cs: 'předané klíče, pneumatiky, doklady a výbava',
        en: 'keys, tyres, documents and equipment handed over',
        ua: 'передані ключі, шини, документи та обладнання',
      },
    },
    {
      fields: ['buyerLatePenalty', 'sellerLatePenalty', 'hiddenDefectPenalty', 'declarationPenalty'],
      label: PENALTIES,
    },
  ],
  work_contract: [
    {
      fields: ['insuranceRequired', 'insuranceLimit'],
      label: cs('pojištění zhotovitele'),
      when: (data) => data.insuranceRequired === true,
    },
    { fields: ['ipAssignment'], label: cs('práva k výstupům díla') },
  ],
  loan: [
    {
      fields: ['securityType', 'guarantorName', 'guarantorId', 'guarantorAddress'],
      label: cs('ručitel'),
      when: (data) => data.securityType === 'guarantee',
    },
    { fields: ['pledgeDescription'], label: cs('zástava'), when: (data) => data.securityType === 'pledge' },
    { fields: ['securityType'], label: cs('směnka'), when: (data) => data.securityType === 'bill' },
  ],
  nda: [
    { fields: ['specialInfoCategories'], label: cs('zvláštní kategorie informací') },
    {
      fields: ['nonSolicitation', 'nonSolicitationPeriod'],
      label: cs('ochrana důvěrných kontaktů'),
      when: (data) => data.nonSolicitation === true,
    },
    {
      fields: ['nonCompete', 'nonCompetePeriod', 'nonCompeteScope', 'nonCompeteTerritory'],
      label: NON_COMPETE,
      when: (data) => data.nonCompete === true,
    },
  ],
  employment: [
    { fields: ['nonCompete', 'nonCompetePeriod'], label: NON_COMPETE, when: (data) => data.nonCompete === true },
  ],
  service: [
    {
      fields: ['uptime', 'responseTime', 'slaDiscount', 'maxDiscount'],
      label: cs('dostupnost, reakční doba a slevy'),
    },
    { fields: ['confidentialityPenalty'], label: cs('pokuta za porušení mlčenlivosti') },
  ],
  sublease: [
    {
      fields: ['mainLeaseDate'],
      label: { cs: 'datum hlavní nájemní smlouvy', en: 'date of the head lease', ua: 'дата основного договору оренди' },
    },
    { fields: ['minLatePenalty', 'breachPenalty', 'damagePenalty'], label: PENALTIES },
  ],
  power_of_attorney: [
    {
      fields: ['agentPenalty'],
      label: { cs: 'smluvní pokuta pro zmocněnce', en: 'contractual penalty for the agent', ua: 'договірний штраф для повіреного' },
    },
  ],
  cooperation: [
    { fields: ['nonCompete', 'nonCompetePeriod'], label: cs('ochrana důvěrných kontaktů'), when: (data) => data.nonCompete === true },
    { fields: ['ndaPenalty'], label: cs('pokuta za porušení mlčenlivosti') },
  ],
};

function isFilled(value: unknown): boolean {
  if (typeof value === 'boolean') return value;
  const text = String(value ?? '').trim();
  return text !== '' && text !== '0';
}

/** Vyplněné údaje, které v základním dokumentu nebudou. */
export function getBasicTierOmissions(
  contractType: string,
  data: object,
  locale: AppLocale = 'cs',
): string[] {
  const values = data as Record<string, unknown>;
  return (BASIC_TIER_OMISSIONS[contractType] ?? [])
    .filter((item) => (item.when ? item.when(values) : item.fields.some((field) => isFilled(values[field]))))
    .map((item) => item.label[locale]);
}
