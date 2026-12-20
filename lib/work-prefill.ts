// Only catalogue keys cross the site boundary. No user-authored text or personal identifiers.
const titles = {
  okna: 'Výměna výplní otvorů',
  rekonstrukce: 'Rekonstrukce',
  'kalkulacka-v2': 'Stavební práce',
  altan: 'Stavba altánu',
  'bazen-zapusteny': 'Realizace zapuštěného bazénu',
  beton: 'Betonářské práce',
  destovka: 'Systém pro využití dešťové vody',
  'fasadni-omitka': 'Provedení fasádní omítky',
  'fve-navratnost': 'Instalace fotovoltaické elektrárny',
  'garazova-vrata': 'Montáž garážových vrat',
  chodnicek: 'Realizace chodníku',
  koupelna: 'Práce na koupelně',
  'oporna-zed': 'Stavba opěrné zdi',
  pergola: 'Stavba pergoly',
  plot: 'Realizace oplocení',
  'podlahove-topeni': 'Instalace podlahového vytápění',
  'prijezdova-cesta': 'Realizace příjezdové cesty',
  sadrokarton: 'Sádrokartonářské práce',
  schody: 'Realizace schodiště',
  strecha: 'Práce na střeše',
  'tepelne-cerpadlo': 'Instalace tepelného čerpadla',
  terasa: 'Realizace terasy',
  'zahradni-domek': 'Stavba zahradního domku',
  zatepleni: 'Zateplení',
  zdivo: 'Zdění',
};

export const PREFILL_KEY = 'sh_work_prefill';
export const PREFILL_TTL_MS = 5 * 60 * 1000;

export type WorkPrefill = {
  workTitle: string;
  workDescription?: string;
  priceAmount?: string;
  currency?: 'Kč';
  vatIncluded?: boolean;
};

export function parseWorkPrefill(body: string): WorkPrefill | null {
  if (!body || body.length > 256) return null;
  const fields = new URLSearchParams(body);
  for (const key of fields.keys()) {
    if (!['kind', 'count', 'agreedCzk', 'vat'].includes(key) || fields.getAll(key).length !== 1) return null;
  }

  const kind = fields.get('kind');
  if (!kind || !Object.hasOwn(titles, kind)) return null;
  const result: WorkPrefill = { workTitle: titles[kind as keyof typeof titles] };

  const count = fields.get('count');
  if (count !== null) {
    if (kind !== 'okna' || !/^[1-9]\d{0,3}$/.test(count) || Number(count) > 5000) return null;
    result.workDescription = `Výměna výplní otvorů v rozsahu ${count} ks.`;
  }

  const amount = fields.get('agreedCzk');
  const vat = fields.get('vat');
  if (amount !== null || vat !== null) {
    if (!amount || !/^[1-9]\d{0,9}$/.test(amount) || Number(amount) > 1_000_000_000) return null;
    if (vat !== 'included' && vat !== 'excluded') return null;
    result.priceAmount = amount;
    result.currency = 'Kč';
    result.vatIncluded = vat === 'included';
  }
  return result;
}
