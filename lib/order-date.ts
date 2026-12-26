import type { StoredContractData } from './contracts';

/** Den vzniku objednávky (RRRR-MM-DD, pražský čas). Neplatné datum nesmí zablokovat stažení, proto vrací null. */
export function orderDay(orderedAt?: string): string | null {
  const date = new Date(orderedAt ?? NaN);
  return Number.isNaN(date.getTime()) ? null : date.toLocaleDateString('sv-SE', { timeZone: 'Europe/Prague' });
}

/** Klíč, pod kterým formulář ukládá datum uzavření smlouvy. */
export const contractDateKey = (data: Pick<StoredContractData, 'contractType'>) =>
  data.contractType === 'gift' ? 'giftDate' : 'contractDate';

/**
 * Smlouva se skládá znovu při každém stažení. Když zákazník datum uzavření nevyplnil,
 * platí den objednávky, ne den stažení, jinak by se kopie lišila od podepsaného výtisku.
 *
 * Volat až po výpočtu otisku: doplněné datum do něj nepatří a změnilo by ID.
 */
export function withContractDate(data: StoredContractData, orderedAt?: string): StoredContractData {
  const key = contractDateKey(data);
  const day = orderDay(orderedAt);
  return data[key] || !day ? data : { ...data, [key]: day };
}
