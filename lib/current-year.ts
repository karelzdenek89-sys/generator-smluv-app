/**
 * Rok, pro který byl obsah webu naposledy projitý.
 *
 * Konstantu čte jen kontrola změny roku (`scripts/year-rollover-check.ts`);
 * na webu se nikde nevypisuje a její posunutí samo žádný text nezmění.
 * Roky v titulcích, popisech a článcích jsou napsané přímo v nich.
 */
export const CURRENT_YEAR = 2026;

/** Den poslední revize obsahu (ISO). Posouvat jen po skutečné revizi. */
export const LAST_CONTENT_REVISION_ISO = '2026-07-15';
