/** Prázdný předmět zastoupení by se ve specializované šabloně vytiskl jako „neuvedeno“. */
export function missingPoaScope(input: Record<string, unknown>) {
  const has = (value: unknown) => typeof value === 'string' && value.trim().length > 0;
  switch (input.poaType) {
    case 'property':
      return has(input.propertyAddress) ? null : 'propertyAddress';
    case 'court':
      return has(input.courtName) || has(input.caseNumber) ? null : 'courtName';
    case 'company':
      return has(input.companyName) || has(input.companyIco) ? null : 'companyName';
    case 'bank':
      // Rozsah pro bankovní jednání je součástí vzoru i bez určení konkrétního účtu.
      return null;
    default:
      return has(input.customScope) ? null : 'customScope';
  }
}
