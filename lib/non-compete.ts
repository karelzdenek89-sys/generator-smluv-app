/** Nejdelší přípustná doba zákazu konkurence (§ 2975 odst. 2 OZ). */
const MAX_MONTHS = 60;

/** Co chybí zákazu konkurence v NDA; null, když je v pořádku. Sdílí ji formulář i server. */
export function getNonCompeteIssue(data: Record<string, unknown>): { field: string; message: string } | null {
  if (!data.nonCompete) return null;
  const value = (key: string) => String(data[key] ?? '').trim();

  const [, amount, unit] = value('nonCompetePeriod').match(/^(\d+(?:[.,]\d+)?)\s*(m[ěe]s(?:\.|[íi]c(?:[eůu])?)?|roky?|let)$/i) ?? [];
  const months = Number(amount?.replace(',', '.')) * (/^m/i.test(unit ?? '') ? 1 : 12);
  if (!(months > 0 && months <= MAX_MONTHS)) {
    return { field: 'nonCompetePeriod', message: 'Uveďte délku zákazu konkurence, například „24 měsíců“ nebo „2 roky“, nejvýše 5 let (§ 2975 OZ).' };
  }
  if (!value('nonCompeteScope')) {
    return { field: 'nonCompeteScope', message: 'Uveďte činnost, které se zákaz konkurence týká. Bez ní se k zákazu nepřihlíží (§ 2975 OZ).' };
  }
  if (!value('nonCompeteTerritory')) {
    return { field: 'nonCompeteTerritory', message: 'Uveďte území, na kterém zákaz konkurence platí. Bez něj se k zákazu nepřihlíží (§ 2975 OZ).' };
  }
  return null;
}
