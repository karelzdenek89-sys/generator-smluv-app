import { parseCzkCents } from '@/lib/money';

export type PriceRegime = 'fixed' | 'non_binding' | 'estimate' | 'additional_scope';
export type VatRegime = 'none' | 'reduced_12' | 'standard_21' | 'reverse_charge';

// § 37 a § 47 ZDPH. U přenesení daň nepřipočítává dodavatel, přizná ji příjemce.
const INVOICED_VAT_PERCENT = { none: 0, reduced_12: 12, standard_21: 21, reverse_charge: 0 } as const;

export function formatWorkPrice(cents: number): string {
  return `${(cents / 100).toLocaleString('cs-CZ', { maximumFractionDigits: 2 })} Kč`;
}

function vatCents(net: number, rate: number): number {
  // Zaokrouhlit jednou na haléře, včetně půlhaléřů, bez násobení velké částky procenty.
  return Math.floor(net / 100) * rate + Math.round((net % 100) * rate / 100);
}

export function calculateExtraWork(baseInput: string, extraInput: string, vatRegime: VatRegime) {
  const base = parseCzkCents(baseInput);
  const extra = parseCzkCents(extraInput, { allowZero: true });
  if (base === null || extra === null) {
    return {
      ok: false as const,
      baseError: base === null ? 'Zadejte původní cenu díla vyšší než nula, například 250 000,50 Kč.' : '',
      extraError: extra === null ? 'Zadejte nezápornou cenu víceprací, například 35 000,50 Kč.' : '',
    };
  }
  const net = base + extra;
  // Zajistit přesnost i po přičtení 21 % a převodu haléřů na Kč pro Intl.
  if (net > 3_000_000_000_000_000) {
    return { ok: false as const, baseError: '', extraError: 'Součet cen může být nejvýše 30 bilionů Kč. Zkontrolujte obě částky.' };
  }
  const rate = INVOICED_VAT_PERCENT[vatRegime];
  const vat = vatCents(net, rate);
  // § 2622 odst. 3 OZ. Porovnáváme částky, nikoli zaokrouhlené procento na obrazovce.
  const aboveTen = extra > Math.floor(base / 10);
  const percent = extra / base * 100;
  const rounded = percent.toLocaleString('cs-CZ', { maximumFractionDigits: 2 });
  const percentLabel = rounded === '10' && extra * 10 !== base ? (aboveTen ? '> 10 %' : '< 10 %')
    : rounded === '0' && extra > 0 ? '< 0,01 %' : `${rounded} %`;
  return {
    ok: true as const, base, extra, net, rate, vat, payable: net + vat,
    extraPayable: extra + vat - vatCents(base, rate), aboveTen, percentLabel,
  };
}

export function extraWorkAdvice(regime: PriceRegime, result: ReturnType<typeof calculateExtraWork>) {
  if (!result.ok) return null;
  if (result.extra === 0) return { badge: 'Cena se nemění', summary: 'I změnu rozsahu bez dopadu na cenu doporučujeme písemně potvrdit.' };
  if (regime === 'additional_scope') {
    return {
      badge: 'Dohoda o změně rozsahu',
      summary: 'Předem si potvrďte rozsah, cenu a termín. U nově objednaných prací mimo původní dílo samotné procento navýšení nezakládá právo odstoupit podle § 2622 OZ.',
    };
  }
  if (regime === 'fixed') {
    return {
      badge: 'Pevná cena nebo rozpočet bez výhrad (§ 2620–2621 OZ)',
      summary: 'Vyšší náklady na sjednané dílo samy neumožňují jednostranně zvýšit cenu. Při zcela mimořádné nepředvídatelné překážce, která dokončení podstatně ztěžuje, může soud za podmínek § 2620 odst. 2 OZ cenu zvýšit nebo smlouvu zrušit a rozhodnout o vypořádání.',
    };
  }
  if (regime === 'estimate') {
    return {
      badge: 'Cena určená odhadem (§ 2612 OZ)',
      summary: 'Zákon neurčuje pevnou procentní hranici. Podstatné překročení musí zhotovitel oznámit s odůvodněnou novou cenou bez zbytečného odkladu, jakmile je zjistil nebo zjistit měl a mohl. Jinak ztrácí nárok na rozdíl. Pokud objednatel po doručení oznámení bez zbytečného odkladu neodstoupí, platí, že souhlasí. Při odstoupení platí poměrnou část původní ceny, má-li z částečného plnění prospěch.',
    };
  }
  return {
    badge: result.aboveTen ? 'Překročení hranice 10 % (§ 2622 odst. 3 OZ)' : 'Navýšení nepřesahuje 10 % (§ 2622 OZ)',
    summary: (result.aboveTen
      ? 'Požaduje-li zhotovitel takové zvýšení původního rozpočtu s výhradou, objednatel může bez zbytečného odkladu odstoupit. Uhradí část ceny podle rozsahu provedeného díla v původním rozpočtu.'
      : 'Právo odstoupit podle § 2622 odst. 3 OZ tím nevzniká. Ani navýšení do 10 % není automatické.')
      + ' Výhrada neúplnosti se týká nepředvídatelných chybějících prací, výhrada nezávaznosti nevyhnutelného překročení účelných nákladů. Nutnost překročení i výši zvýšení musí zhotovitel oznámit bez zbytečného odkladu, jakmile se ukáže nevyhnutelnost překročení. Jinak nárok zaniká.',
  };
}
